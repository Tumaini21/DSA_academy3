import { motion } from 'framer-motion';
import type { AikoExpression } from '@/types';
import type { ReactNode } from 'react';

interface AikoCharacterProps {
  expression: AikoExpression;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  animate?: boolean;
  className?: string;
}

const sizeMap = {
  sm: 'w-24 h-32',
  md: 'w-40 h-52',
  lg: 'w-56 h-72',
  xl: 'w-72 h-96',
};

export function AikoCharacter({ 
  expression = 'happy', 
  size = 'md', 
  animate = true,
  className = '' 
}: AikoCharacterProps) {
  const expressions: Record<AikoExpression, ReactNode> = {
    happy: <HappyFace />,
    thinking: <ThinkingFace />,
    excited: <ExcitedFace />,
    gentle: <GentleFace />,
    cheering: <CheeringFace />,
    proud: <ProudFace />,
    surprised: <SurprisedFace />,
    winking: <WinkingFace />,
    determined: <DeterminedFace />,
  };

  return (
    <motion.div
      className={`relative ${sizeMap[size]} ${className}`}
      animate={animate ? {
        y: [0, -5, 0],
      } : undefined}
      transition={{
        duration: 3,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
    >
      {/* Sparkles around Aiko */}
      <Sparkles />
      
      {/* Main SVG Character */}
      <svg
        viewBox="0 0 200 280"
        className="w-full h-full"
        style={{ filter: 'drop-shadow(0 10px 20px rgba(255, 105, 180, 0.3))' }}
      >
        <defs>
          {/* Gradients */}
          <linearGradient id="hairGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFB6C1" />
            <stop offset="50%" stopColor="#FFC0CB" />
            <stop offset="100%" stopColor="#FF69B4" />
          </linearGradient>
          <linearGradient id="skinGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFF5EE" />
            <stop offset="100%" stopColor="#FFE4E1" />
          </linearGradient>
          <linearGradient id="uniformGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#E6E6FA" />
            <stop offset="100%" stopColor="#DDA0DD" />
          </linearGradient>
          <linearGradient id="skirtGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#DA70D6" />
            <stop offset="100%" stopColor="#BA55D3" />
          </linearGradient>
          <radialGradient id="eyeGradient" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#4B0082" />
            <stop offset="100%" stopColor="#8A2BE2" />
          </radialGradient>
          <radialGradient id="blushGradient" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#FFB6C1" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#FFB6C1" stopOpacity="0" />
          </radialGradient>
        </defs>

        {/* Tail (animated) */}
        <motion.g
          animate={animate ? {
            rotate: [-5, 5, -5],
          } : undefined}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{ originX: 0.3, originY: 0.8 }}
        >
          <ellipse cx="45" cy="220" rx="25" ry="40" fill="url(#hairGradient)" />
          <ellipse cx="40" cy="240" rx="15" ry="25" fill="#FF69B4" />
        </motion.g>

        {/* Back Hair */}
        <path
          d="M50 60 Q20 100 25 160 Q30 200 50 220 Q70 200 75 160 Q80 100 50 60"
          fill="url(#hairGradient)"
        />
        <path
          d="M150 60 Q180 100 175 160 Q170 200 150 220 Q130 200 125 160 Q120 100 150 60"
          fill="url(#hairGradient)"
        />

        {/* Body/Uniform */}
        <path
          d="M70 140 L60 200 L65 240 L100 250 L135 240 L140 200 L130 140 Z"
          fill="url(#uniformGradient)"
        />
        
        {/* Collar */}
        <path
          d="M70 140 L100 170 L130 140 L120 130 L100 150 L80 130 Z"
          fill="#FFF"
          stroke="#DDA0DD"
          strokeWidth="2"
        />
        
        {/* Red Bow Tie */}
        <path d="M85 155 L70 145 L70 165 Z" fill="#DC143C" />
        <path d="M115 155 L130 145 L130 165 Z" fill="#DC143C" />
        <circle cx="100" cy="155" r="8" fill="#DC143C" />

        {/* Skirt */}
        <path
          d="M65 240 L50 280 L75 275 L100 280 L125 275 L150 280 L135 240 Z"
          fill="url(#skirtGradient)"
        />
        
        {/* Pleats on skirt */}
        <line x1="75" y1="242" x2="70" y2="278" stroke="#9932CC" strokeWidth="1" />
        <line x1="90" y1="245" x2="88" y2="278" stroke="#9932CC" strokeWidth="1" />
        <line x1="110" y1="245" x2="112" y2="278" stroke="#9932CC" strokeWidth="1" />
        <line x1="125" y1="242" x2="130" y2="278" stroke="#9932CC" strokeWidth="1" />

        {/* Arms */}
        <ellipse cx="55" cy="180" rx="12" ry="35" fill="url(#skinGradient)" transform="rotate(20 55 180)" />
        <ellipse cx="145" cy="180" rx="12" ry="35" fill="url(#skinGradient)" transform="rotate(-20 145 180)" />

        {/* Head */}
        <ellipse cx="100" cy="90" rx="55" ry="60" fill="url(#skinGradient)" />

        {/* Horse Ears (animated) */}
        <motion.g
          animate={animate ? {
            rotate: [0, 3, 0, -3, 0],
          } : undefined}
          transition={{
            duration: 4,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{ originX: 0.5, originY: 0.8 }}
        >
          {/* Left Ear */}
          <ellipse cx="55" cy="45" rx="15" ry="25" fill="url(#hairGradient)" transform="rotate(-20 55 45)" />
          <ellipse cx="55" cy="45" rx="8" ry="15" fill="#FFB6C1" transform="rotate(-20 55 45)" />
          
          {/* Right Ear */}
          <ellipse cx="145" cy="45" rx="15" ry="25" fill="url(#hairGradient)" transform="rotate(20 145 45)" />
          <ellipse cx="145" cy="45" rx="8" ry="15" fill="#FFB6C1" transform="rotate(20 145 45)" />
        </motion.g>

        {/* Front Hair */}
        <path
          d="M45 50 Q30 80 35 110 Q40 90 50 80 Q45 100 55 115 Q60 90 70 75 Q65 95 75 110 Q80 85 90 70 Q85 90 95 105 Q100 80 100 60 Q100 80 105 105 Q115 90 110 70 Q120 85 125 110 Q135 95 130 75 Q140 90 145 115 Q155 100 150 80 Q160 90 165 110 Q170 80 155 50 Q150 30 100 25 Q50 30 45 50"
          fill="url(#hairGradient)"
        />

        {/* Ribbons (animated) */}
        <motion.g
          animate={animate ? {
            rotate: [-3, 3, -3],
            x: [-2, 2, -2],
          } : undefined}
          transition={{
            duration: 2.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{ originX: 0.3, originY: 0.3 }}
        >
          <path d="M40 70 Q20 90 25 120 L35 110 Q30 90 45 75 Z" fill="#DC143C" />
          <circle cx="45" cy="70" r="6" fill="#DC143C" />
        </motion.g>
        <motion.g
          animate={animate ? {
            rotate: [-3, 3, -3],
            x: [-2, 2, -2],
          } : undefined}
          transition={{
            duration: 2.5,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          style={{ originX: 0.7, originY: 0.3 }}
        >
          <path d="M160 70 Q180 90 175 120 L165 110 Q170 90 155 75 Z" fill="#DC143C" />
          <circle cx="155" cy="70" r="6" fill="#DC143C" />
        </motion.g>

        {/* Face Expression */}
        <g transform="translate(0, 5)">
          {expressions[expression]}
        </g>
      </svg>
    </motion.div>
  );
}

// Face Expression Components
function HappyFace() {
  return (
    <>
      {/* Eyes */}
      <ellipse cx="75" cy="85" rx="12" ry="15" fill="url(#eyeGradient)" />
      <ellipse cx="125" cy="85" rx="12" ry="15" fill="url(#eyeGradient)" />
      <circle cx="78" cy="82" r="4" fill="#FFF" />
      <circle cx="128" cy="82" r="4" fill="#FFF" />
      
      {/* Blush */}
      <ellipse cx="60" cy="100" rx="12" ry="8" fill="url(#blushGradient)" />
      <ellipse cx="140" cy="100" rx="12" ry="8" fill="url(#blushGradient)" />
      
      {/* Smile */}
      <path d="M85 110 Q100 125 115 110" stroke="#FF69B4" strokeWidth="3" fill="none" strokeLinecap="round" />
    </>
  );
}

function ThinkingFace() {
  return (
    <>
      {/* Eyes - one looking up */}
      <ellipse cx="75" cy="85" rx="10" ry="12" fill="url(#eyeGradient)" />
      <ellipse cx="125" cy="80" rx="10" ry="8" fill="url(#eyeGradient)" />
      <circle cx="77" cy="83" r="3" fill="#FFF" />
      <circle cx="127" cy="78" r="3" fill="#FFF" />
      
      {/* Blush */}
      <ellipse cx="60" cy="100" rx="10" ry="6" fill="url(#blushGradient)" />
      
      {/* Small smile */}
      <path d="M90 115 Q100 118 110 115" stroke="#FF69B4" strokeWidth="2" fill="none" strokeLinecap="round" />
      
      {/* Thinking bubble */}
      <circle cx="145" cy="50" r="3" fill="#87CEEB" opacity="0.6" />
      <circle cx="155" cy="40" r="5" fill="#87CEEB" opacity="0.5" />
      <circle cx="170" cy="30" r="8" fill="#E6F3FF" opacity="0.7" />
    </>
  );
}

function ExcitedFace() {
  return (
    <>
      {/* Sparkly eyes */}
      <ellipse cx="75" cy="85" rx="14" ry="16" fill="url(#eyeGradient)" />
      <ellipse cx="125" cy="85" rx="14" ry="16" fill="url(#eyeGradient)" />
      <circle cx="72" cy="80" r="5" fill="#FFF" />
      <circle cx="122" cy="80" r="5" fill="#FFF" />
      <circle cx="80" cy="88" r="2" fill="#FFF" />
      <circle cx="130" cy="88" r="2" fill="#FFF" />
      
      {/* Heavy blush */}
      <ellipse cx="58" cy="102" rx="14" ry="10" fill="url(#blushGradient)" />
      <ellipse cx="142" cy="102" rx="14" ry="10" fill="url(#blushGradient)" />
      
      {/* Big open smile */}
      <path d="M80 110 Q100 135 120 110 Z" fill="#FF69B4" />
      <path d="M85 115 Q100 125 115 115" fill="#FF1493" />
    </>
  );
}

function GentleFace() {
  return (
    <>
      {/* Soft eyes */}
      <ellipse cx="75" cy="88" rx="11" ry="13" fill="url(#eyeGradient)" />
      <ellipse cx="125" cy="88" rx="11" ry="13" fill="url(#eyeGradient)" />
      <circle cx="77" cy="86" r="4" fill="#FFF" />
      <circle cx="127" cy="86" r="4" fill="#FFF" />
      
      {/* Gentle blush */}
      <ellipse cx="62" cy="102" rx="11" ry="7" fill="url(#blushGradient)" />
      <ellipse cx="138" cy="102" rx="11" ry="7" fill="url(#blushGradient)" />
      
      {/* Gentle smile */}
      <path d="M88 115 Q100 122 112 115" stroke="#FF69B4" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </>
  );
}

function CheeringFace() {
  return (
    <>
      {/* Wide excited eyes */}
      <ellipse cx="75" cy="82" rx="13" ry="15" fill="url(#eyeGradient)" />
      <ellipse cx="125" cy="82" rx="13" ry="15" fill="url(#eyeGradient)" />
      <circle cx="72" cy="78" r="5" fill="#FFF" />
      <circle cx="122" cy="78" r="5" fill="#FFF" />
      
      {/* Star highlights in eyes */}
      <path d="M75 75 L77 80 L82 80 L78 83 L80 88 L75 85 L70 88 L72 83 L68 80 L73 80 Z" fill="#FFD700" />
      <path d="M125 75 L127 80 L132 80 L128 83 L130 88 L125 85 L120 88 L122 83 L118 80 L123 80 Z" fill="#FFD700" />
      
      {/* Big smile */}
      <path d="M82 108 Q100 128 118 108 Z" fill="#FF69B4" />
      
      {/* Cheering arms (raised) */}
      <ellipse cx="35" cy="150" rx="10" ry="30" fill="#FFE4E1" transform="rotate(-40 35 150)" />
      <ellipse cx="165" cy="150" rx="10" ry="30" fill="#FFE4E1" transform="rotate(40 165 150)" />
    </>
  );
}

function ProudFace() {
  return (
    <>
      {/* Confident eyes */}
      <ellipse cx="75" cy="85" rx="12" ry="14" fill="url(#eyeGradient)" />
      <ellipse cx="125" cy="85" rx="12" ry="14" fill="url(#eyeGradient)" />
      <circle cx="78" cy="82" r="4" fill="#FFF" />
      <circle cx="128" cy="82" r="4" fill="#FFF" />
      
      {/* Eyebrows raised */}
      <path d="M65 70 Q75 65 85 70" stroke="#FF69B4" strokeWidth="2" fill="none" />
      <path d="M115 70 Q125 65 135 70" stroke="#FF69B4" strokeWidth="2" fill="none" />
      
      {/* Proud smile */}
      <path d="M88 115 Q100 120 112 115" stroke="#FF69B4" strokeWidth="3" fill="none" strokeLinecap="round" />
      
      {/* Sparkle */}
      <path d="M150 50 L152 55 L157 55 L153 58 L155 63 L150 60 L145 63 L147 58 L143 55 L148 55 Z" fill="#FFD700" />
    </>
  );
}

function SurprisedFace() {
  return (
    <>
      {/* Wide eyes */}
      <circle cx="75" cy="85" r="14" fill="url(#eyeGradient)" />
      <circle cx="125" cy="85" r="14" fill="url(#eyeGradient)" />
      <circle cx="75" cy="85" r="5" fill="#FFF" />
      <circle cx="125" cy="85" r="5" fill="#FFF" />
      
      {/* Raised eyebrows */}
      <path d="M62 65 Q75 55 88 65" stroke="#FF69B4" strokeWidth="2.5" fill="none" />
      <path d="M112 65 Q125 55 138 65" stroke="#FF69B4" strokeWidth="2.5" fill="none" />
      
      {/* Open mouth */}
      <ellipse cx="100" cy="120" rx="10" ry="12" fill="#FF69B4" />
      <ellipse cx="100" cy="124" rx="6" ry="5" fill="#FF1493" />
    </>
  );
}

function WinkingFace() {
  return (
    <>
      {/* Open eye */}
      <ellipse cx="75" cy="85" rx="12" ry="15" fill="url(#eyeGradient)" />
      <circle cx="78" cy="82" r="4" fill="#FFF" />
      
      {/* Winking eye */}
      <path d="M115 85 Q125 80 135 85" stroke="#4B0082" strokeWidth="3" fill="none" strokeLinecap="round" />
      
      {/* Blush */}
      <ellipse cx="60" cy="100" rx="11" ry="7" fill="url(#blushGradient)" />
      <ellipse cx="140" cy="100" rx="11" ry="7" fill="url(#blushGradient)" />
      
      {/* Playful smile */}
      <path d="M88 112 Q100 122 112 112" stroke="#FF69B4" strokeWidth="3" fill="none" strokeLinecap="round" />
      
      {/* Heart */}
      <path d="M145 55 Q150 45 155 55 Q160 45 155 60 L150 65 L145 60 Q140 45 145 55" fill="#FF69B4" />
    </>
  );
}

function DeterminedFace() {
  return (
    <>
      {/* Focused eyes */}
      <ellipse cx="75" cy="85" rx="12" ry="13" fill="url(#eyeGradient)" />
      <ellipse cx="125" cy="85" rx="12" ry="13" fill="url(#eyeGradient)" />
      <circle cx="78" cy="83" r="3" fill="#FFF" />
      <circle cx="128" cy="83" r="3" fill="#FFF" />
      
      {/* Determined eyebrows */}
      <path d="M63 72 L87 78" stroke="#FF69B4" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M137 72 L113 78" stroke="#FF69B4" strokeWidth="2.5" strokeLinecap="round" />
      
      {/* Determined smile */}
      <path d="M90 115 Q100 118 110 115" stroke="#FF69B4" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      
      {/* Fire mark */}
      <path d="M150 45 Q155 35 160 45 Q165 40 160 55 Q155 60 150 55 Q145 40 150 45" fill="#FF4500" />
    </>
  );
}

function Sparkles() {
  return (
    <>
      <motion.div
        className="absolute -top-2 -left-2 text-yellow-400 text-xl"
        animate={{ 
          opacity: [0, 1, 0],
          scale: [0.5, 1, 0.5],
          rotate: [0, 180, 360]
        }}
        transition={{ duration: 2, repeat: Infinity, delay: 0 }}
      >
        ✨
      </motion.div>
      <motion.div
        className="absolute -top-1 -right-3 text-pink-400 text-lg"
        animate={{ 
          opacity: [0, 1, 0],
          scale: [0.5, 1, 0.5],
          rotate: [0, -180, -360]
        }}
        transition={{ duration: 2.5, repeat: Infinity, delay: 0.5 }}
      >
        ✦
      </motion.div>
      <motion.div
        className="absolute top-1/3 -left-4 text-cyan-400 text-sm"
        animate={{ 
          opacity: [0, 1, 0],
          scale: [0.5, 1, 0.5]
        }}
        transition={{ duration: 3, repeat: Infinity, delay: 1 }}
      >
        ★
      </motion.div>
      <motion.div
        className="absolute bottom-1/4 -right-2 text-purple-400 text-lg"
        animate={{ 
          opacity: [0, 1, 0],
          scale: [0.5, 1, 0.5],
          rotate: [0, 90, 0]
        }}
        transition={{ duration: 2, repeat: Infinity, delay: 1.5 }}
      >
        ✧
      </motion.div>
    </>
  );
}

export default AikoCharacter;
