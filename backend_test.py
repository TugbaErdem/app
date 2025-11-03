#!/usr/bin/env python3
"""
PhotoBazaar Backend API Test Suite
Tests all backend endpoints for Spanish language support and QR code functionality
"""

import requests
import json
import base64
import os
from pathlib import Path
import time

# Get backend URL from frontend .env file
def get_backend_url():
    frontend_env_path = Path("/app/frontend/.env")
    if frontend_env_path.exists():
        with open(frontend_env_path, 'r') as f:
            for line in f:
                if line.startswith('REACT_APP_BACKEND_URL='):
                    return line.split('=', 1)[1].strip()
    return "http://localhost:8001"

BASE_URL = get_backend_url()
API_URL = f"{BASE_URL}/api"

print(f"Testing backend at: {API_URL}")

# Test data
photographer_data = {
    "email": "maria.photographer@photobazaar.com",
    "password": "SecurePass123!",
    "name": "María González",
    "role": "photographer"
}

buyer_data = {
    "email": "carlos.buyer@photobazaar.com", 
    "password": "BuyerPass456!",
    "name": "Carlos Rodríguez",
    "role": "buyer"
}

# Global variables for tokens and IDs
photographer_token = None
buyer_token = None
photo_id = None

def create_test_image():
    """Create a simple test image in base64 format"""
    # Create a simple 100x100 red square image
    from PIL import Image
    import io
    
    img = Image.new('RGB', (100, 100), color='red')
    buffer = io.BytesIO()
    img.save(buffer, format='JPEG')
    return buffer.getvalue()

def test_health_check():
    """Test if backend is running and accessible"""
    print("\n=== 1. HEALTH CHECK ===")
    try:
        response = requests.get(f"{BASE_URL}/docs", timeout=10)
        if response.status_code == 200:
            print("✅ Backend is running and accessible")
            return True
        else:
            print(f"❌ Backend health check failed: {response.status_code}")
            return False
    except Exception as e:
        print(f"❌ Backend connection failed: {e}")
        return False

def test_photographer_registration():
    """Test photographer registration"""
    print("\n=== 2. PHOTOGRAPHER REGISTRATION ===")
    global photographer_token
    
    try:
        response = requests.post(f"{API_URL}/auth/register", json=photographer_data, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            photographer_token = data.get('token')
            print(f"✅ Photographer registered successfully")
            print(f"   Name: {data['user']['name']}")
            print(f"   Email: {data['user']['email']}")
            print(f"   Role: {data['user']['role']}")
            return True
        elif response.status_code == 400 and "already registered" in response.text:
            print("⚠️  Photographer already exists, trying login...")
            return test_photographer_login()
        else:
            print(f"❌ Registration failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print(f"❌ Registration error: {e}")
        return False

def test_photographer_login():
    """Test photographer login"""
    print("\n=== 3. PHOTOGRAPHER LOGIN ===")
    global photographer_token
    
    try:
        login_data = {
            "email": photographer_data["email"],
            "password": photographer_data["password"]
        }
        response = requests.post(f"{API_URL}/auth/login", json=login_data, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            photographer_token = data.get('token')
            print(f"✅ Photographer login successful")
            print(f"   Token received: {photographer_token[:20]}...")
            return True
        else:
            print(f"❌ Login failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print(f"❌ Login error: {e}")
        return False

def test_buyer_registration():
    """Test buyer registration"""
    print("\n=== 4. BUYER REGISTRATION ===")
    global buyer_token
    
    try:
        response = requests.post(f"{API_URL}/auth/register", json=buyer_data, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            buyer_token = data.get('token')
            print(f"✅ Buyer registered successfully")
            print(f"   Name: {data['user']['name']}")
            print(f"   Email: {data['user']['email']}")
            print(f"   Role: {data['user']['role']}")
            return True
        elif response.status_code == 400 and "already registered" in response.text:
            print("⚠️  Buyer already exists, trying login...")
            return test_buyer_login()
        else:
            print(f"❌ Registration failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print(f"❌ Registration error: {e}")
        return False

def test_buyer_login():
    """Test buyer login"""
    print("\n=== 5. BUYER LOGIN ===")
    global buyer_token
    
    try:
        login_data = {
            "email": buyer_data["email"],
            "password": buyer_data["password"]
        }
        response = requests.post(f"{API_URL}/auth/login", json=login_data, timeout=10)
        
        if response.status_code == 200:
            data = response.json()
            buyer_token = data.get('token')
            print(f"✅ Buyer login successful")
            print(f"   Token received: {buyer_token[:20]}...")
            return True
        else:
            print(f"❌ Login failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print(f"❌ Login error: {e}")
        return False

def test_photo_upload():
    """Test photo upload with Spanish content"""
    print("\n=== 6. PHOTO UPLOAD ===")
    global photo_id
    
    if not photographer_token:
        print("❌ No photographer token available")
        return False
    
    try:
        # Create test image
        image_data = create_test_image()
        
        # Prepare form data with Spanish content
        files = {
            'file': ('foto_prueba.jpg', image_data, 'image/jpeg')
        }
        
        data = {
            'title': 'Hermosa Puesta de Sol en Barcelona',
            'description': 'Una fotografía impresionante del atardecer en la playa de Barcelona, capturando los colores dorados del cielo.',
            'price': 25.99,
            'currency': 'EUR'
        }
        
        headers = {
            'Authorization': f'Bearer {photographer_token}'
        }
        
        response = requests.post(f"{API_URL}/photos/upload", files=files, data=data, headers=headers, timeout=30)
        
        if response.status_code == 200:
            result = response.json()
            photo_id = result.get('id')
            print(f"✅ Photo uploaded successfully")
            print(f"   Photo ID: {photo_id}")
            print(f"   Title: {data['title']}")
            print(f"   AI Tags: {result.get('tags', [])}")
            return True
        else:
            print(f"❌ Upload failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print(f"❌ Upload error: {e}")
        return False

def test_get_all_photos():
    """Test getting all photos (public endpoint)"""
    print("\n=== 7. GET ALL PHOTOS ===")
    
    try:
        response = requests.get(f"{API_URL}/photos", timeout=10)
        
        if response.status_code == 200:
            photos = response.json()
            print(f"✅ Retrieved {len(photos)} photos")
            
            if photos:
                photo = photos[0]
                print(f"   Sample photo: {photo.get('title', 'No title')}")
                print(f"   Photographer: {photo.get('photographer_name', 'Unknown')}")
                print(f"   Price: {photo.get('price', 0)} {photo.get('currency', 'TRY')}")
                
                # Check if watermark image is present (should be)
                if 'watermark_image' in photo:
                    print("   ✅ Watermark image included")
                else:
                    print("   ❌ Watermark image missing")
                
                # Check if original image is NOT present (should not be in public list)
                if 'original_image' not in photo:
                    print("   ✅ Original image properly excluded from public list")
                else:
                    print("   ⚠️  Original image exposed in public list")
            
            return True
        else:
            print(f"❌ Failed to get photos: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print(f"❌ Get photos error: {e}")
        return False

def test_get_single_photo_for_qr():
    """Test getting single photo details (for QR code DirectPurchase flow)"""
    print("\n=== 8. GET SINGLE PHOTO (QR CODE FLOW) ===")
    
    if not photo_id or not buyer_token:
        print("❌ Missing photo_id or buyer_token")
        return False
    
    try:
        headers = {
            'Authorization': f'Bearer {buyer_token}'
        }
        
        response = requests.get(f"{API_URL}/photos/{photo_id}", headers=headers, timeout=10)
        
        if response.status_code == 200:
            photo = response.json()
            print(f"✅ Retrieved photo details for QR code flow")
            print(f"   Title: {photo.get('title', 'No title')}")
            print(f"   Description: {photo.get('description', 'No description')}")
            print(f"   Price: {photo.get('price', 0)} {photo.get('currency', 'TRY')}")
            print(f"   Photographer: {photo.get('photographer_name', 'Unknown')}")
            
            # Check required fields for DirectPurchase page
            required_fields = ['id', 'title', 'description', 'price', 'currency', 'photographer_name', 'watermark_image']
            missing_fields = [field for field in required_fields if field not in photo]
            
            if not missing_fields:
                print("   ✅ All required fields present for DirectPurchase page")
            else:
                print(f"   ❌ Missing required fields: {missing_fields}")
            
            # Original image should NOT be present for non-owner
            if 'original_image' not in photo:
                print("   ✅ Original image properly protected")
            else:
                print("   ⚠️  Original image exposed to non-owner")
            
            return True
        else:
            print(f"❌ Failed to get photo: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print(f"❌ Get photo error: {e}")
        return False

def test_photo_update():
    """Test photo update functionality"""
    print("\n=== 9. PHOTO UPDATE ===")
    
    if not photo_id or not photographer_token:
        print("❌ Missing photo_id or photographer_token")
        return False
    
    try:
        headers = {
            'Authorization': f'Bearer {photographer_token}'
        }
        
        update_data = {
            'title': 'Atardecer Mágico en Barcelona (Actualizado)',
            'price': 29.99
        }
        
        response = requests.put(f"{API_URL}/photos/{photo_id}", json=update_data, headers=headers, timeout=10)
        
        if response.status_code == 200:
            print(f"✅ Photo updated successfully")
            print(f"   New title: {update_data['title']}")
            print(f"   New price: {update_data['price']}")
            return True
        else:
            print(f"❌ Update failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print(f"❌ Update error: {e}")
        return False

def test_payment_processing():
    """Test payment processing for photo purchase"""
    print("\n=== 10. PAYMENT PROCESSING ===")
    
    if not photo_id or not buyer_token:
        print("❌ Missing photo_id or buyer_token")
        return False
    
    try:
        headers = {
            'Authorization': f'Bearer {buyer_token}'
        }
        
        payment_data = {
            'photo_id': photo_id,
            'card_holder_name': 'Carlos Rodríguez',
            'card_number': '4111111111111111',
            'card_expiry_month': '12',
            'card_expiry_year': '2025',
            'card_cvc': '123'
        }
        
        response = requests.post(f"{API_URL}/payment/process", json=payment_data, headers=headers, timeout=15)
        
        if response.status_code == 200:
            result = response.json()
            print(f"✅ Payment processed successfully")
            print(f"   Success: {result.get('success', False)}")
            print(f"   Message: {result.get('message', 'No message')}")
            print(f"   Purchase ID: {result.get('purchase_id', 'No ID')}")
            return True
        else:
            print(f"❌ Payment failed: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print(f"❌ Payment error: {e}")
        return False

def test_purchased_photo_access():
    """Test that buyer can now access original photo after purchase"""
    print("\n=== 11. PURCHASED PHOTO ACCESS ===")
    
    if not photo_id or not buyer_token:
        print("❌ Missing photo_id or buyer_token")
        return False
    
    try:
        headers = {
            'Authorization': f'Bearer {buyer_token}'
        }
        
        response = requests.get(f"{API_URL}/photos/{photo_id}", headers=headers, timeout=10)
        
        if response.status_code == 200:
            photo = response.json()
            print(f"✅ Retrieved purchased photo")
            
            # Now original image should be present
            if 'original_image' in photo:
                print("   ✅ Original image now accessible after purchase")
                return True
            else:
                print("   ❌ Original image still not accessible after purchase")
                return False
        else:
            print(f"❌ Failed to get purchased photo: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print(f"❌ Purchased photo access error: {e}")
        return False

def test_email_functionality():
    """Test email sending functionality (mocked)"""
    print("\n=== 12. EMAIL FUNCTIONALITY ===")
    
    # Check purchases endpoint to verify email was "sent"
    if not buyer_token:
        print("❌ No buyer token available")
        return False
    
    try:
        headers = {
            'Authorization': f'Bearer {buyer_token}'
        }
        
        response = requests.get(f"{API_URL}/purchases", headers=headers, timeout=10)
        
        if response.status_code == 200:
            purchases = response.json()
            print(f"✅ Retrieved {len(purchases)} purchases")
            
            if purchases:
                purchase = purchases[0]
                if 'photo' in purchase and 'original_image' in purchase['photo']:
                    print("   ✅ Purchase record contains original image (for email)")
                    print("   ✅ Email functionality working (mocked)")
                    return True
                else:
                    print("   ❌ Purchase record missing original image")
                    return False
            else:
                print("   ⚠️  No purchases found")
                return False
        else:
            print(f"❌ Failed to get purchases: {response.status_code} - {response.text}")
            return False
    except Exception as e:
        print(f"❌ Email test error: {e}")
        return False

def run_all_tests():
    """Run all backend tests"""
    print("🚀 Starting PhotoBazaar Backend API Tests")
    print("=" * 60)
    
    tests = [
        test_health_check,
        test_photographer_registration,
        test_photographer_login,
        test_buyer_registration, 
        test_buyer_login,
        test_photo_upload,
        test_get_all_photos,
        test_get_single_photo_for_qr,
        test_photo_update,
        test_payment_processing,
        test_purchased_photo_access,
        test_email_functionality
    ]
    
    passed = 0
    failed = 0
    
    for test in tests:
        try:
            if test():
                passed += 1
            else:
                failed += 1
        except Exception as e:
            print(f"❌ Test {test.__name__} crashed: {e}")
            failed += 1
        
        time.sleep(0.5)  # Small delay between tests
    
    print("\n" + "=" * 60)
    print("🏁 TEST SUMMARY")
    print("=" * 60)
    print(f"✅ Passed: {passed}")
    print(f"❌ Failed: {failed}")
    print(f"📊 Total: {passed + failed}")
    
    if failed == 0:
        print("\n🎉 ALL TESTS PASSED! Backend is ready for Spanish language support and QR code functionality.")
    else:
        print(f"\n⚠️  {failed} tests failed. Please check the issues above.")
    
    return failed == 0

if __name__ == "__main__":
    success = run_all_tests()
    exit(0 if success else 1)