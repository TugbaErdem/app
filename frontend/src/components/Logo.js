export default function Logo({ className = "w-10 h-10" }) {
  return (
    <svg 
      className={className} 
      viewBox="0 0 100 100" 
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Camera body gradient background */}
      <defs>
        <linearGradient id="cameraGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: '#4A9DAF', stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: '#FF9D76', stopOpacity: 1 }} />
        </linearGradient>
        <linearGradient id="lensGradient" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" style={{ stopColor: '#FF9D76', stopOpacity: 1 }} />
          <stop offset="100%" style={{ stopColor: '#FF8A5B', stopOpacity: 1 }} />
        </linearGradient>
      </defs>
      
      {/* Outer camera body */}
      <rect 
        x="15" 
        y="25" 
        width="70" 
        height="55" 
        rx="8" 
        fill="url(#cameraGradient)"
      />
      
      {/* Top viewfinder bump */}
      <rect 
        x="35" 
        y="15" 
        width="30" 
        height="15" 
        rx="4" 
        fill="url(#cameraGradient)"
      />
      
      {/* Lens outer circle */}
      <circle 
        cx="50" 
        cy="52" 
        r="20" 
        fill="#fff"
        opacity="0.9"
      />
      
      {/* Lens gradient circle */}
      <circle 
        cx="50" 
        cy="52" 
        r="16" 
        fill="url(#lensGradient)"
      />
      
      {/* Lens inner reflection */}
      <circle 
        cx="50" 
        cy="52" 
        r="12" 
        fill="#2A5F6D"
      />
      
      {/* Lens highlight */}
      <circle 
        cx="45" 
        cy="47" 
        r="5" 
        fill="#fff"
        opacity="0.6"
      />
      
      {/* Flash */}
      <circle 
        cx="72" 
        cy="35" 
        r="4" 
        fill="#FFE5D9"
      />
      
      {/* Shutter button */}
      <circle 
        cx="50" 
        cy="22" 
        r="3" 
        fill="#FFE5D9"
      />
      
      {/* Decorative dots for style */}
      <circle cx="25" cy="35" r="2" fill="#fff" opacity="0.7" />
      <circle cx="75" cy="65" r="2" fill="#fff" opacity="0.7" />
      
      {/* Bottom accent line */}
      <rect 
        x="20" 
        y="75" 
        width="60" 
        height="3" 
        rx="1.5" 
        fill="#fff"
        opacity="0.4"
      />
    </svg>
  );
}
