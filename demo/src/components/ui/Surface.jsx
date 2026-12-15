import React from 'react';

export default function Surface({
  children,
  variant = 'primary',
  sweep = true,
  className = '',
  style = undefined,
  ...rest
}) {
  const bgClass =
    variant === 'elevated'
      ? 'bg-[#FFFFFF] dark:bg-[#111624]'
      : variant === 'nested'
        ? 'bg-[#F5F7FB] dark:bg-[#141C2E]'
        : 'bg-[#FFFFFF] dark:bg-[#0E1422]';

  return (
    <div
      style={style}
      className={`${
        sweep ? 'card-edge-sweep ' : ''
      }rounded-3xl ${bgClass} border border-[#E2E8F0] dark:border-white/[0.08] shadow-[var(--card-shadow)] p-6 md:p-8 ${className}`}
      {...rest}
    >
      {children}
    </div>
  );
}
