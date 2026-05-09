import React from 'react';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  glow?: 'cyan' | 'purple' | 'pink' | 'none';
  hover?: boolean;
  onClick?: () => void;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children, className = '', glow = 'none', hover = false, onClick,
}) => {
  const glowClass = glow !== 'none' ? `neon-glow-${glow}` : '';
  const hoverClass = hover ? 'glass-hover interactive' : '';
  const tag = onClick ? 'button' : 'div';

  return React.createElement(tag, {
    className: `glass rounded-2xl ${glowClass} ${hoverClass} ${className}`,
    onClick,
    type: onClick ? 'button' : undefined,
  }, children);
};

interface NeonButtonProps {
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'cyan' | 'purple' | 'pink' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  className?: string;
  disabled?: boolean;
  active?: boolean;
}

export const NeonButton: React.FC<NeonButtonProps> = ({
  children, onClick, variant = 'cyan', size = 'md', className = '', disabled = false, active = false,
}) => {
  const baseStyles = 'font-semibold rounded-xl transition-all duration-200 flex items-center justify-center gap-2 cursor-pointer';

  const sizeStyles = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-5 py-2.5 text-sm',
    lg: 'px-7 py-3.5 text-base',
  };

  const variantStyles = {
    cyan: `bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border border-cyan-500/30 text-cyan-400 
           hover:from-cyan-500/30 hover:to-blue-500/30 hover:border-cyan-400/50 hover:shadow-[0_0_20px_rgba(0,240,255,0.2)]
           ${active ? 'from-cyan-500/40 to-blue-500/40 border-cyan-400/60 shadow-[0_0_25px_rgba(0,240,255,0.3)]' : ''}`,
    purple: `bg-gradient-to-r from-purple-500/20 to-violet-500/20 border border-purple-500/30 text-purple-400
             hover:from-purple-500/30 hover:to-violet-500/30 hover:border-purple-400/50 hover:shadow-[0_0_20px_rgba(168,85,247,0.2)]
             ${active ? 'from-purple-500/40 to-violet-500/40 border-purple-400/60' : ''}`,
    pink: `bg-gradient-to-r from-pink-500/20 to-rose-500/20 border border-pink-500/30 text-pink-400
           hover:from-pink-500/30 hover:to-rose-500/30 hover:border-pink-400/50 hover:shadow-[0_0_20px_rgba(255,45,85,0.2)]
           ${active ? 'from-pink-500/40 to-rose-500/40 border-pink-400/60' : ''}`,
    ghost: `bg-white/5 border border-white/10 text-white/70 hover:bg-white/10 hover:text-white/90
            ${active ? 'bg-white/15 border-white/20 text-white' : ''}`,
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} 
                  ${disabled ? 'opacity-40 cursor-not-allowed' : ''} ${className}`}
    >
      {children}
    </button>
  );
};

interface ToggleSwitchProps {
  enabled: boolean;
  onChange: (val: boolean) => void;
  color?: string;
  size?: 'sm' | 'md';
}

export const ToggleSwitch: React.FC<ToggleSwitchProps> = ({
  enabled, onChange, color = '#00f0ff', size = 'md',
}) => {
  const dims = size === 'sm' ? 'w-9 h-5' : 'w-11 h-6';
  const dotSize = size === 'sm' ? 'w-3.5 h-3.5' : 'w-4.5 h-4.5';
  return (
    <button
      onClick={() => onChange(!enabled)}
      className={`${dims} rounded-full transition-all duration-300 relative cursor-pointer flex-shrink-0`}
      style={{
        background: enabled ? `${color}30` : 'rgba(255,255,255,0.1)',
        border: `1px solid ${enabled ? `${color}60` : 'rgba(255,255,255,0.15)'}`,
        boxShadow: enabled ? `0 0 12px ${color}30` : 'none',
      }}
    >
      <span
        className={`${dotSize} rounded-full absolute top-1/2 transition-all duration-300`}
        style={{
          left: enabled ? 'calc(100% - 2px)' : '2px',
          transform: enabled ? 'translate(-100%, -50%)' : 'translate(0, -50%)',
          background: enabled ? color : 'rgba(255,255,255,0.4)',
          boxShadow: enabled ? `0 0 8px ${color}60` : 'none',
        }}
      />
    </button>
  );
};

interface ProgressRingProps {
  progress: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
}

export const ProgressRing: React.FC<ProgressRingProps> = ({
  progress, size = 48, strokeWidth = 3, color = '#00f0ff',
}) => {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (progress / 100) * circumference;

  return (
    <svg width={size} height={size} className="transform -rotate-90">
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none"
        stroke="rgba(255,255,255,0.08)" strokeWidth={strokeWidth} />
      <circle cx={size / 2} cy={size / 2} r={radius} fill="none"
        stroke={color} strokeWidth={strokeWidth}
        strokeDasharray={circumference} strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: 'stroke-dashoffset 0.3s ease', filter: `drop-shadow(0 0 4px ${color}50)` }} />
    </svg>
  );
};
