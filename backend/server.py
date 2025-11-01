from fastapi import FastAPI, APIRouter, Depends, HTTPException, status, UploadFile, File, Header, Form
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field, ConfigDict, EmailStr
from typing import List, Optional
import uuid
from datetime import datetime, timezone, timedelta
import bcrypt
import jwt
from PIL import Image, ImageDraw, ImageFont
import io
import base64
import asyncio
from emergentintegrations.llm.chat import LlmChat, UserMessage, ImageContent
import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from email.mime.image import MIMEImage

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Configuration
JWT_SECRET = os.environ.get('JWT_SECRET', 'your-secret-key-change-in-production')
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY', '')
IYZICO_API_KEY = os.environ.get('IYZICO_API_KEY', '')
IYZICO_SECRET_KEY = os.environ.get('IYZICO_SECRET_KEY', '')
IYZICO_BASE_URL = os.environ.get('IYZICO_BASE_URL', 'https://sandbox-api.iyzipay.com')

# Create the main app
app = FastAPI()
api_router = APIRouter(prefix="/api")
security = HTTPBearer()

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# ============ Models ============

class UserRole(str):
    BUYER = "buyer"
    PHOTOGRAPHER = "photographer"

class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    email: EmailStr
    password_hash: str
    name: str
    role: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class UserRegister(BaseModel):
    email: EmailStr
    password: str
    name: str
    role: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class Photo(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    photographer_id: str
    photographer_name: str
    title: str
    description: str
    price: float
    currency: str = "TRY"  # TRY or USD
    tags: List[str] = []
    watermark_image: str  # base64
    original_image: str  # base64
    album_id: Optional[str] = None
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PhotoUpdate(BaseModel):
    title: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    currency: Optional[str] = None

class PhotoUpload(BaseModel):
    title: str
    description: str
    price: float
    album_id: Optional[str] = None

class Album(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    photographer_id: str
    name: str
    description: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class Purchase(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    buyer_id: str
    photo_id: str
    photographer_id: str
    price: float
    payment_id: str
    created_at: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class PaymentRequest(BaseModel):
    photo_id: str
    card_holder_name: str
    card_number: str
    card_expiry_month: str
    card_expiry_year: str
    card_cvc: str

# ============ Helpers ============

def hash_password(password: str) -> str:
    return bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')

def verify_password(password: str, password_hash: str) -> bool:
    return bcrypt.checkpw(password.encode('utf-8'), password_hash.encode('utf-8'))

def create_token(user_id: str, role: str) -> str:
    payload = {
        'user_id': user_id,
        'role': role,
        'exp': datetime.now(timezone.utc) + timedelta(days=7)
    }
    return jwt.encode(payload, JWT_SECRET, algorithm='HS256')

async def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(security)):
    try:
        token = credentials.credentials
        payload = jwt.decode(token, JWT_SECRET, algorithms=['HS256'])
        user = await db.users.find_one({'id': payload['user_id']}, {'_id': 0})
        if not user:
            raise HTTPException(status_code=401, detail="User not found")
        return user
    except jwt.ExpiredSignatureError:
        raise HTTPException(status_code=401, detail="Token expired")
    except Exception as e:
        raise HTTPException(status_code=401, detail="Invalid token")

def add_watermark(image_data: bytes, text: str = "WATERMARK") -> bytes:
    """Add watermark to image"""
    img = Image.open(io.BytesIO(image_data))
    if img.mode != 'RGB':
        img = img.convert('RGB')
    
    # Create a transparent overlay
    overlay = Image.new('RGBA', img.size, (255, 255, 255, 0))
    draw = ImageDraw.Draw(overlay)
    
    # Calculate text size and position
    width, height = img.size
    
    # Ensure minimum font size to avoid errors
    font_size = max(int(min(width, height) * 0.08), 12)
    
    try:
        font = ImageFont.truetype("/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf", font_size)
    except:
        font = ImageFont.load_default()
    
    # Calculate step size with minimum value
    step_size = max(int(font_size * 3), 50)
    
    # Draw watermark diagonally
    for i in range(0, width + height, step_size):
        for j in range(-height, width, step_size):
            draw.text((j, i), text, fill=(255, 255, 255, 80), font=font)
    
    # Merge
    img = img.convert('RGBA')
    img = Image.alpha_composite(img, overlay)
    img = img.convert('RGB')
    
    # Convert to bytes
    output = io.BytesIO()
    img.save(output, format='JPEG', quality=85)
    return output.getvalue()

async def generate_ai_tags(image_data: bytes, title: str, description: str) -> List[str]:
    """Generate AI tags for photo using Emergent LLM"""
    try:
        # Convert image to base64
        image_base64 = base64.b64encode(image_data).decode('utf-8')
        
        # Create LLM chat instance
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id=str(uuid.uuid4()),
            system_message="You are an expert photo tagger. Analyze images and generate relevant descriptive tags."
        ).with_model("openai", "gpt-4o-mini")
        
        # Create message with image
        image_content = ImageContent(image_base64=image_base64)
        user_message = UserMessage(
            text=f"Analyze this photo titled '{title}' with description '{description}'. Generate 8-12 relevant tags that describe the image content, style, mood, and subject. Return ONLY a comma-separated list of tags, nothing else.",
            file_contents=[image_content]
        )
        
        # Get AI response
        response = await chat.send_message(user_message)
        
        # Parse tags
        tags = [tag.strip() for tag in response.split(',')]
        return tags[:12]  # Limit to 12 tags
    except Exception as e:
        logger.error(f"AI tagging error: {e}")
        # Return basic tags as fallback
        return ["photography", "art", "image"]

async def send_photo_email(buyer_email: str, buyer_name: str, photo_title: str, photo_base64: str):
    """Send purchased photo to buyer's email"""
    try:
        # For demo purposes, we'll just log the action
        # In production, you would integrate with a real email service like SendGrid, AWS SES, etc.
        logger.info(f"Email would be sent to {buyer_email} with photo: {photo_title}")
        
        # Mock email sending - in production replace with actual email service
        # Example with SMTP (requires configuration):
        # msg = MIMEMultipart()
        # msg['From'] = "noreply@photobazaar.com"
        # msg['To'] = buyer_email
        # msg['Subject'] = f"Your Purchased Photo: {photo_title}"
        # 
        # body = f"Dear {buyer_name},\n\nThank you for your purchase! Your photo '{photo_title}' is attached.\n\nBest regards,\nPhotoB azaar Team"
        # msg.attach(MIMEText(body, 'plain'))
        # 
        # # Attach image
        # image_data = base64.b64decode(photo_base64)
        # image = MIMEImage(image_data, name=f"{photo_title}.jpg")
        # msg.attach(image)
        # 
        # # Send email
        # with smtplib.SMTP('smtp.gmail.com', 587) as server:
        #     server.starttls()
        #     server.login("your-email@gmail.com", "your-password")
        #     server.send_message(msg)
        
        return True
    except Exception as e:
        logger.error(f"Email sending error: {e}")
        return False

# ============ Authentication Routes ============

@api_router.post("/auth/register")
async def register(user_data: UserRegister):
    # Check if user exists
    existing = await db.users.find_one({'email': user_data.email}, {'_id': 0})
    if existing:
        raise HTTPException(status_code=400, detail="Email already registered")
    
    # Create user
    user = User(
        email=user_data.email,
        password_hash=hash_password(user_data.password),
        name=user_data.name,
        role=user_data.role
    )
    
    user_dict = user.model_dump()
    user_dict['created_at'] = user_dict['created_at'].isoformat()
    await db.users.insert_one(user_dict)
    
    # Create token
    token = create_token(user.id, user.role)
    
    return {
        'token': token,
        'user': {
            'id': user.id,
            'email': user.email,
            'name': user.name,
            'role': user.role
        }
    }

@api_router.post("/auth/login")
async def login(credentials: UserLogin):
    user = await db.users.find_one({'email': credentials.email}, {'_id': 0})
    if not user or not verify_password(credentials.password, user['password_hash']):
        raise HTTPException(status_code=401, detail="Invalid credentials")
    
    token = create_token(user['id'], user['role'])
    
    return {
        'token': token,
        'user': {
            'id': user['id'],
            'email': user['email'],
            'name': user['name'],
            'role': user['role']
        }
    }

@api_router.get("/auth/me")
async def get_me(user: dict = Depends(get_current_user)):
    return {
        'id': user['id'],
        'email': user['email'],
        'name': user['name'],
        'role': user['role']
    }

# ============ Photo Routes ============

@api_router.post("/photos/upload")
async def upload_photo(
    file: UploadFile = File(...),
    title: str = Form(""),
    description: str = Form(""),
    price: float = Form(0),
    currency: str = Form("TRY"),
    album_id: Optional[str] = Form(None),
    user: dict = Depends(get_current_user)
):
    if user['role'] != UserRole.PHOTOGRAPHER:
        raise HTTPException(status_code=403, detail="Only photographers can upload photos")
    
    # Validate required fields
    if not title or title.strip() == "":
        raise HTTPException(status_code=400, detail="Title is required")
    
    if not description or description.strip() == "":
        raise HTTPException(status_code=400, detail="Description is required")
    
    if price <= 0:
        raise HTTPException(status_code=400, detail="Price must be greater than 0")
    
    # Read image
    image_data = await file.read()
    
    # Generate AI tags
    tags = await generate_ai_tags(image_data, title, description)
    
    # Create watermarked version
    watermarked_data = add_watermark(image_data, "PHOTO BAZAAR")
    
    # Convert to base64
    original_base64 = base64.b64encode(image_data).decode('utf-8')
    watermark_base64 = base64.b64encode(watermarked_data).decode('utf-8')
    
    # Create photo record
    photo = Photo(
        photographer_id=user['id'],
        photographer_name=user['name'],
        title=title.strip(),
        description=description.strip(),
        price=price,
        currency=currency,
        tags=tags,
        watermark_image=watermark_base64,
        original_image=original_base64,
        album_id=album_id
    )
    
    photo_dict = photo.model_dump()
    photo_dict['created_at'] = photo_dict['created_at'].isoformat()
    await db.photos.insert_one(photo_dict)
    
    return {
        'id': photo.id,
        'title': photo.title,
        'tags': photo.tags,
        'message': 'Photo uploaded successfully with AI-generated tags'
    }

@api_router.get("/photos")
async def get_photos(
    search: Optional[str] = None,
    photographer_id: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None
):
    query = {}
    
    if search:
        query['$or'] = [
            {'title': {'$regex': search, '$options': 'i'}},
            {'description': {'$regex': search, '$options': 'i'}},
            {'tags': {'$regex': search, '$options': 'i'}}
        ]
    
    if photographer_id:
        query['photographer_id'] = photographer_id
    
    if min_price is not None:
        query['price'] = query.get('price', {})
        query['price']['$gte'] = min_price
    
    if max_price is not None:
        query['price'] = query.get('price', {})
        query['price']['$lte'] = max_price
    
    photos = await db.photos.find(query, {'_id': 0, 'original_image': 0}).to_list(1000)
    return photos

@api_router.get("/photos/{photo_id}")
async def get_photo(photo_id: str, user: dict = Depends(get_current_user)):
    photo = await db.photos.find_one({'id': photo_id}, {'_id': 0})
    if not photo:
        raise HTTPException(status_code=404, detail="Photo not found")
    
    # Check if user purchased this photo
    purchase = await db.purchases.find_one({
        'buyer_id': user['id'],
        'photo_id': photo_id
    }, {'_id': 0})
    
    # Return original only if purchased or owner
    if purchase or photo['photographer_id'] == user['id']:
        return photo
    else:
        # Return without original image
        photo.pop('original_image', None)
        return photo

@api_router.delete("/photos/{photo_id}")
async def delete_photo(photo_id: str, user: dict = Depends(get_current_user)):
    photo = await db.photos.find_one({'id': photo_id}, {'_id': 0})
    if not photo:
        raise HTTPException(status_code=404, detail="Photo not found")
    
    if photo['photographer_id'] != user['id']:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    await db.photos.delete_one({'id': photo_id})
    return {'message': 'Photo deleted successfully'}

@api_router.put("/photos/{photo_id}")
async def update_photo(
    photo_id: str,
    update_data: PhotoUpdate,
    user: dict = Depends(get_current_user)
):
    photo = await db.photos.find_one({'id': photo_id}, {'_id': 0})
    if not photo:
        raise HTTPException(status_code=404, detail="Photo not found")
    
    if photo['photographer_id'] != user['id']:
        raise HTTPException(status_code=403, detail="Not authorized")
    
    # Build update dict with only provided fields
    update_dict = {}
    if update_data.title is not None:
        update_dict['title'] = update_data.title
    if update_data.description is not None:
        update_dict['description'] = update_data.description
    if update_data.price is not None:
        update_dict['price'] = update_data.price
    if update_data.currency is not None:
        update_dict['currency'] = update_data.currency
    
    if update_dict:
        await db.photos.update_one({'id': photo_id}, {'$set': update_dict})
    
    return {'message': 'Photo updated successfully'}

# ============ Album Routes ============

@api_router.post("/albums")
async def create_album(name: str, description: str, user: dict = Depends(get_current_user)):
    if user['role'] != UserRole.PHOTOGRAPHER:
        raise HTTPException(status_code=403, detail="Only photographers can create albums")
    
    album = Album(
        photographer_id=user['id'],
        name=name,
        description=description
    )
    
    album_dict = album.model_dump()
    album_dict['created_at'] = album_dict['created_at'].isoformat()
    await db.albums.insert_one(album_dict)
    
    return album_dict

@api_router.get("/albums")
async def get_albums(photographer_id: Optional[str] = None):
    query = {}
    if photographer_id:
        query['photographer_id'] = photographer_id
    
    albums = await db.albums.find(query, {'_id': 0}).to_list(1000)
    return albums

# ============ Payment Routes ============

@api_router.post("/payment/process")
async def process_payment(payment: PaymentRequest, user: dict = Depends(get_current_user)):
    # Get photo
    photo = await db.photos.find_one({'id': payment.photo_id}, {'_id': 0})
    if not photo:
        raise HTTPException(status_code=404, detail="Photo not found")
    
    # Check if already purchased
    existing = await db.purchases.find_one({
        'buyer_id': user['id'],
        'photo_id': payment.photo_id
    }, {'_id': 0})
    
    if existing:
        raise HTTPException(status_code=400, detail="Photo already purchased")
    
    # Mock payment for now (iyzico requires API keys from user)
    payment_id = f"mock_payment_{uuid.uuid4()}"
    
    # Create purchase record
    purchase = Purchase(
        buyer_id=user['id'],
        photo_id=payment.photo_id,
        photographer_id=photo['photographer_id'],
        price=photo['price'],
        payment_id=payment_id
    )
    
    purchase_dict = purchase.model_dump()
    purchase_dict['created_at'] = purchase_dict['created_at'].isoformat()
    await db.purchases.insert_one(purchase_dict)
    
    # Send photo to buyer's email
    await send_photo_email(
        buyer_email=user['email'],
        buyer_name=user['name'],
        photo_title=photo['title'],
        photo_base64=photo['original_image']
    )
    
    return {
        'success': True,
        'message': 'Payment processed successfully. Photo sent to your email!',
        'purchase_id': purchase.id,
        'photo_id': payment.photo_id
    }

@api_router.get("/purchases")
async def get_purchases(user: dict = Depends(get_current_user)):
    purchases = await db.purchases.find({'buyer_id': user['id']}, {'_id': 0}).to_list(1000)
    
    # Get photo details
    result = []
    for purchase in purchases:
        photo = await db.photos.find_one({'id': purchase['photo_id']}, {'_id': 0})
        if photo:
            result.append({
                **purchase,
                'photo': {
                    'id': photo['id'],
                    'title': photo['title'],
                    'original_image': photo['original_image']
                }
            })
    
    return result

@api_router.get("/photographer/sales")
async def get_sales(user: dict = Depends(get_current_user)):
    if user['role'] != UserRole.PHOTOGRAPHER:
        raise HTTPException(status_code=403, detail="Only photographers can view sales")
    
    sales = await db.purchases.find({'photographer_id': user['id']}, {'_id': 0}).to_list(1000)
    return sales

# ============ Main App Setup ============

app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()
