import React from 'react';
import { motion } from 'framer-motion';

export type AvatarState = 'neutral' | 'thinking' | 'happy' | 'excited';

interface ARIAAvatarProps {
  state: AvatarState;
  message?: string | null;
  className?: string;
  sizeClassName?: string;
}

export function ARIAAvatar({ state = 'neutral', message, className = '', sizeClassName = 'w-14 h-14' }: ARIAAvatarProps) {
  const getMouthPath = () => {
    switch (state) {
      case 'happy':
      case 'excited':
        return "M24 38 Q32 48 40 38"; // big smile
      case 'thinking':
        return "M24 40 Q28 38 32 40 T40 40"; // wavy line
      case 'neutral':
      default:
        return "M24 40 Q32 40 40 40"; // straight line
    }
  };

  const getEyeOffset = () => {
    switch (state) {
      case 'thinking': return { x: 3, y: -2 };
      case 'excited': return { x: 0, y: -1 };
      default: return { x: 0, y: 0 };
    }
  };

  const isExcited = state === 'excited';
  const isHappy = state === 'happy' || isExcited;
  const eyeOffset = getEyeOffset();

  return (
    <div className={`relative flex flex-col items-end ${className}`}>
      {message && (
        <motion.div 
          initial={{ opacity: 0, y: 10, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, scale: 0.9 }}
          className="mb-4 mr-8 max-w-[280px] p-4 glass-card border-primary/30 rounded-2xl rounded-br-sm text-sm text-foreground shadow-[0_0_20px_rgba(79,142,247,0.2)]"
        >
          {message}
        </motion.div>
      )}
      
      <motion.div 
        className={`${sizeClassName} filter drop-shadow-[0_0_15px_rgba(162,89,255,0.4)]`}
        animate={
          state === 'thinking' ? { y: [0, -5, 0], transition: { repeat: Infinity, duration: 2 } } : 
          state === 'excited' ? { y: [0, -8, 0], transition: { repeat: Infinity, duration: 0.5 } } : 
          { y: [0, -3, 0], transition: { repeat: Infinity, duration: 3 } }
        }
      >
        <svg viewBox="0 0 64 64" xmlns="http://www.w3.org/2000/svg" className="w-full h-full">
          <defs>
            <radialGradient id="avatarGrad" cx="50%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#7B5FFF"/>
              <stop offset="100%" stopColor="#3D1FA8"/>
            </radialGradient>
            <filter id="glow">
              <feGaussianBlur stdDeviation="2" result="coloredBlur"/>
              <feMerge><feMergeNode in="coloredBlur"/><feMergeNode in="SourceGraphic"/></feMerge>
            </filter>
          </defs>
          
          {/* Main Body */}
          <circle cx="32" cy="32" r="28" fill="url(#avatarGrad)" filter="url(#glow)"/>
          
          {/* Ears */}
          <ellipse cx="8" cy="28" rx="5" ry="7" fill="#5A45CC"/>
          <ellipse cx="56" cy="28" rx="5" ry="7" fill="#5A45CC"/>
          <ellipse cx="8" cy="28" rx="2.5" ry="4" fill="#A259FF"/>
          <ellipse cx="56" cy="28" rx="2.5" ry="4" fill="#A259FF"/>
          
          {/* Eyes Base */}
          <ellipse cx="22" cy="28" rx={isExcited ? 6 : 5} ry={isExcited ? 6.5 : 5.5} fill="#fff"/>
          <ellipse cx="42" cy="28" rx={isExcited ? 6 : 5} ry={isExcited ? 6.5 : 5.5} fill="#fff"/>
          
          {/* Pupils */}
          <g transform={`translate(${eyeOffset.x}, ${eyeOffset.y})`}>
            {isExcited ? (
              <>
                <path d="M22 24 L24 28 L28 29 L24 30 L22 34 L20 30 L16 29 L20 28 Z" fill="#2A1A7A"/>
                <path d="M42 24 L44 28 L48 29 L44 30 L42 34 L40 30 L36 29 L40 28 Z" fill="#2A1A7A"/>
              </>
            ) : (
              <>
                <circle cx="23" cy="29" r="3" fill="#2A1A7A" />
                <circle cx="43" cy="29" r="3" fill="#2A1A7A" />
                <circle cx="24" cy="27.5" r="1.2" fill="#fff" opacity="0.9"/>
                <circle cx="44" cy="27.5" r="1.2" fill="#fff" opacity="0.9"/>
              </>
            )}
          </g>

          {/* Mouth */}
          <path d={getMouthPath()} stroke="#fff" strokeWidth="2.5" fill="none" strokeLinecap="round" className="transition-all duration-300"/>
          
          {/* Antenna */}
          <line x1="32" y1="4" x2="32" y2="14" stroke="#A259FF" strokeWidth="2"/>
          <circle cx="32" cy="3" r="3" fill={state === 'thinking' ? "#A259FF" : "#4F8EF7"} filter="url(#glow)">
            {state === 'thinking' && (
              <animate attributeName="opacity" values="0.4;1;0.4" dur="1s" repeatCount="indefinite" />
            )}
          </circle>
          
          {/* Cheeks */}
          {(isHappy || state === 'thinking') && (
            <>
              <ellipse cx="16" cy="36" rx="5" ry="3" fill="#FF6BA8" opacity={isExcited ? "0.6" : "0.3"}/>
              <ellipse cx="48" cy="36" rx="5" ry="3" fill="#FF6BA8" opacity={isExcited ? "0.6" : "0.3"}/>
            </>
          )}
        </svg>
      </motion.div>
    </div>
  );
}
