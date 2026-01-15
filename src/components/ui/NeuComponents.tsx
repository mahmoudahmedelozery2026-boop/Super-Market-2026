import React from 'react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { motion } from 'framer-motion';

// --- Utils ---
export function cn(...inputs: (string | undefined | null | false)[]) {
  return twMerge(clsx(inputs));
}

// --- Card ---
interface CardProps {
  children?: React.ReactNode;
  className?: string;
}

export const NeuCard: React.FC<CardProps> = ({ children, className }) => {
  return (
    <div className={cn("glass-panel rounded-2xl p-6 relative overflow-hidden", className)}>
      <div className="absolute top-0 left-0 w-full h-full bg-gradient-to-br from-white/40 to-transparent pointer-events-none" />
      <div className="relative z-10">{children}</div>
    </div>
  );
};

// --- Button ---
interface ButtonProps extends React.ComponentPropsWithoutRef<'button'> {
  variant?: 'primary' | 'danger' | 'success' | 'flat';
}

export const NeuButton: React.FC<ButtonProps> = ({ children, className, variant = 'primary', ...props }) => {
  const variants = {
    primary: "bg-blue-500 text-white shadow-[6px_6px_12px_rgba(59,130,246,0.3),-6px_-6px_12px_rgba(255,255,255,0.8)] hover:bg-blue-600 active:shadow-[inset_4px_4px_8px_rgba(0,0,0,0.2)]",
    danger: "bg-red-500 text-white shadow-[6px_6px_12px_rgba(239,68,68,0.3),-6px_-6px_12px_rgba(255,255,255,0.8)] hover:bg-red-600 active:shadow-[inset_4px_4px_8px_rgba(0,0,0,0.2)]",
    success: "bg-emerald-500 text-white shadow-[6px_6px_12px_rgba(16,185,129,0.3),-6px_-6px_12px_rgba(255,255,255,0.8)] hover:bg-emerald-600 active:shadow-[inset_4px_4px_8px_rgba(0,0,0,0.2)]",
    flat: "neu-flat text-gray-700 hover:text-blue-600 active:neu-pressed"
  };

  return (
    <motion.button
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.96 }}
      className={cn(
        "px-6 py-3 rounded-xl font-semibold transition-all duration-200 outline-none flex items-center justify-center gap-2",
        variants[variant],
        className
      )}
      {...(props as any)}
    >
      {children}
    </motion.button>
  );
};

// --- Input ---
export const NeuInput = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  (props, ref) => {
    return (
      <div className="neu-pressed rounded-xl p-1">
        <input
          ref={ref}
          {...props}
          className={cn(
            "w-full bg-transparent px-4 py-3 outline-none text-gray-700 placeholder-gray-400 rounded-lg",
            props.className
          )}
        />
      </div>
    );
  }
);
NeuInput.displayName = 'NeuInput';