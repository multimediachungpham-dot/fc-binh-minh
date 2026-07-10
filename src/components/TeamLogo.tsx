import React from 'react';

interface TeamLogoProps {
  className?: string;
  size?: number;
}

export default function TeamLogo({ className = '', size = 48 }: TeamLogoProps) {
  return (
    <svg
      id="fc-binh-minh-vector-logo"
      className={className}
      width={size}
      height={size}
      viewBox="0 0 500 500"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* Outer Glow / Drop Shadow filter */}
      <defs>
        <filter id="logo-glow" x="-10%" y="-10%" width="120%" height="120%">
          <feDropShadow dx="0" dy="8" stdDeviation="6" floodColor="#FF3B30" floodOpacity="0.3" />
        </filter>
        
        {/* Gradients */}
        <linearGradient id="shieldGrad" x1="250" y1="0" x2="250" y2="500" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF4500" />
          <stop offset="60%" stopColor="#B22222" />
          <stop offset="100%" stopColor="#111111" />
        </linearGradient>

        <linearGradient id="goldGrad" x1="0" y1="0" x2="500" y2="500" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFE066" />
          <stop offset="50%" stopColor="#F5A623" />
          <stop offset="100%" stopColor="#D97706" />
        </linearGradient>

        <linearGradient id="sunGrad" x1="250" y1="130" x2="250" y2="280" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFF9E6" />
          <stop offset="40%" stopColor="#FFCC00" />
          <stop offset="100%" stopColor="#FF4500" />
        </linearGradient>

        <linearGradient id="seaGrad" x1="250" y1="230" x2="250" y2="290" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#E65100" />
          <stop offset="100%" stopColor="#1A0C00" />
        </linearGradient>

        <linearGradient id="ribbonGrad" x1="250" y1="310" x2="250" y2="410" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#222222" />
          <stop offset="100%" stopColor="#050505" />
        </linearGradient>
      </defs>

      {/* 1. Shield Background with Golden border */}
      <path
        d="M 250,20 C 370,20 450,80 450,150 C 450,300 370,410 250,470 C 130,410 50,300 50,150 C 50,80 130,20 250,20 Z"
        fill="url(#shieldGrad)"
        stroke="url(#goldGrad)"
        strokeWidth="14"
        strokeLinejoin="round"
        filter="url(#logo-glow)"
      />

      {/* Innermost golden trim */}
      <path
        d="M 250,35 C 355,35 430,90 430,150 C 430,285 355,385 250,445 C 145,385 70,285 70,150 C 70,90 145,35 250,35 Z"
        fill="none"
        stroke="url(#goldGrad)"
        strokeWidth="3"
        strokeOpacity="0.5"
      />

      {/* 2. Rising Sun (Bình Minh) in Center */}
      <g id="rising-sun-group">
        {/* Rays */}
        <g stroke="url(#goldGrad)" strokeWidth="6" strokeLinecap="round" opacity="0.85">
          {/* Main rays radiating */}
          <line x1="250" y1="210" x2="250" y2="60" />
          <line x1="250" y1="210" x2="355" y2="105" />
          <line x1="250" y1="210" x2="390" y2="210" />
          <line x1="250" y1="210" x2="350" y2="310" />
          <line x1="250" y1="210" x2="145" y2="105" />
          <line x1="250" y1="210" x2="110" y2="210" />
          <line x1="250" y1="210" x2="150" y2="310" />
          {/* Sub-rays */}
          <line x1="250" y1="210" x2="305" y2="75" strokeWidth="4" />
          <line x1="250" y1="210" x2="380" y2="150" strokeWidth="4" />
          <line x1="250" y1="210" x2="380" y2="265" strokeWidth="4" />
          <line x1="250" y1="210" x2="195" y2="75" strokeWidth="4" />
          <line x1="250" y1="210" x2="120" y2="150" strokeWidth="4" />
          <line x1="250" y1="210" x2="120" y2="265" strokeWidth="4" />
        </g>

        {/* Sun body */}
        <circle cx="250" cy="210" r="75" fill="url(#sunGrad)" />
      </g>

      {/* 3. Sea/Mountain Horizon lines representing sunrise */}
      <path
        d="M 100,215 Q 175,205 250,215 T 400,215 L 420,290 C 370,300 250,310 80,290 Z"
        fill="url(#seaGrad)"
        opacity="0.85"
      />
      
      {/* Horizon sun reflection lines */}
      <ellipse cx="250" cy="235" rx="50" ry="4" fill="#FFD000" />
      <ellipse cx="250" cy="247" rx="35" ry="3" fill="#FFAC00" />
      <ellipse cx="250" cy="258" rx="20" ry="2" fill="#FF7B00" />

      {/* Birds Soaring */}
      <path d="M 140,110 Q 150,100 155,108 Q 160,100 170,110 Q 160,115 155,110 Q 150,115 140,110 Z" fill="#222222" />
      <path d="M 330,120 Q 338,112 342,118 Q 346,112 354,120 Q 346,124 342,120 Q 338,124 330,120 Z" fill="#222222" />

      {/* 4. Text Banner Ribbon across the lower portion of shield */}
      <path
        d="M 40,330 C 130,360 370,360 460,330 L 440,400 C 350,430 150,430 60,400 Z"
        fill="url(#ribbonGrad)"
        stroke="url(#goldGrad)"
        strokeWidth="6"
        strokeLinejoin="round"
      />
      {/* Ribbon folded corners */}
      <path d="M 40,330 L 60,305 L 60,335 Z" fill="#8B0000" />
      <path d="M 460,330 L 440,305 L 440,335 Z" fill="#8B0000" />

      {/* Text "FC BÌNH MINH" styled with gold trim */}
      <text
        x="250"
        y="380"
        fill="url(#goldGrad)"
        fontFamily="'Impact', 'Arial Black', sans-serif"
        fontSize="36"
        fontWeight="900"
        letterSpacing="2"
        textAnchor="middle"
        stroke="#000000"
        strokeWidth="3"
        paintOrder="stroke fill"
      >
        FC BÌNH MINH
      </text>

      {/* 5. A gorgeous high-quality classic soccer ball at the bottom */}
      <g id="soccer-ball" transform="translate(250, 442) scale(0.65)">
        {/* Ball shadow */}
        <circle cx="0" cy="0" r="45" fill="#000" opacity="0.3" transform="translate(0, 5)" />
        {/* Ball base */}
        <circle cx="0" cy="0" r="42" fill="#FFFFFF" stroke="url(#goldGrad)" strokeWidth="6" />
        
        {/* Pentagons & Hexagons lines */}
        <path d="M 0,-15 L 14,-5 L 9,11 L -9,11 L -14,-5 Z" fill="#222" /> {/* Center Pent */}
        
        {/* Radiating lines to other pentagons */}
        <line x1="0" y1="-15" x2="0" y2="-32" stroke="#222" strokeWidth="3" />
        <line x1="14" y1="-5" x2="30" y2="-12" stroke="#222" strokeWidth="3" />
        <line x1="9" y1="11" x2="22" y2="28" stroke="#222" strokeWidth="3" />
        <line x1="-9" y1="11" x2="-22" y2="28" stroke="#222" strokeWidth="3" />
        <line x1="-14" y1="-5" x2="-30" y2="-12" stroke="#222" strokeWidth="3" />

        {/* Outer pentagons */}
        <path d="M 0,-32 L 12,-41 L 28,-36 L 25,-20 L 14,-5 Z" fill="none" stroke="#222" strokeWidth="3" />
        <path d="M 30,-12 L 40,-4 L 38,15 L 22,21 L 9,11 Z" fill="none" stroke="#222" strokeWidth="3" />
        <path d="M -9,11 L -22,21 L -38,15 L -40,-4 L -30,-12 Z" fill="none" stroke="#222" strokeWidth="3" />
        <path d="M -14,-5 L -30,-12 L -28,-36 L -12,-41 L 0,-32 Z" fill="none" stroke="#222" strokeWidth="3" />
        
        {/* Top/Side pent/hex segments */}
        <path d="M 0,-32 L -12,-41 L -8,-42 L 8,-42 L 12,-41 Z" fill="#222" />
        <path d="M 30,-12 L 40,-4 L 42,-15 L 35,-28 L 28,-36 Z" fill="#222" />
        <path d="M -30,-12 L -40,-4 L -42,-15 L -35,-28 L -28,-36 Z" fill="#222" />
        <path d="M 22,21 L 38,15 L 33,32 L 18,38 L 9,11 Z" fill="none" stroke="#222" strokeWidth="3" />
        <path d="M -22,21 L -38,15 L -33,32 L -18,38 L -9,11 Z" fill="none" stroke="#222" strokeWidth="3" />
        <path d="M 18,38 L -18,38 L -10,42 L 10,42 Z" fill="#222" />
      </g>
    </svg>
  );
}
