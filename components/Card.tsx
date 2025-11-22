
import React from 'react';
import { GameItem } from '../types';
import { motion } from 'framer-motion';

interface CardProps {
  item: GameItem;
  isActive: boolean; // Highlighted during demo or click
  isError: boolean;
  onClick: (id: number) => void;
  disabled: boolean;
}

export const Card: React.FC<CardProps> = ({ item, isActive, isError, onClick, disabled }) => {
  return (
    <motion.button
      layout
      whileTap={!disabled ? { scale: 0.95 } : undefined}
      animate={
        isError
          ? { x: [0, -10, 10, -10, 10, 0] } // Shake animation
          : isActive
          ? { scale: 1.05, opacity: 1 }
          : { scale: 1, opacity: 1 } // Default state
      }
      transition={{ duration: 0.4, ease: "easeOut" }}
      onClick={() => !disabled && onClick(item.id)}
      className={`
        relative w-full aspect-square rounded-3xl overflow-hidden
        transition-all duration-500 ease-out
        bg-white
        ${isActive 
          ? 'shadow-[0_0_40px_rgba(143,163,150,0.6)] ring-4 ring-montessori-accent/50' 
          : 'shadow-[0_10px_30px_rgba(0,0,0,0.05)] hover:shadow-[0_15px_35px_rgba(0,0,0,0.08)]'
        }
      `}
      aria-label={`Play sound ${item.name}`}
    >
      {/* Minimalist center dot (optional, helps fixate focus) - kept blank per request for "white board" */}
      <div className={`
        w-full h-full flex items-center justify-center
        transition-colors duration-500
        ${isActive ? 'bg-montessori-accent/5' : 'bg-transparent'}
      `} />
    </motion.button>
  );
};