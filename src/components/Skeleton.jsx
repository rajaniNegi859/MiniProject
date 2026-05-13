import React from 'react';

const Skeleton = ({ className = '', variant = 'line' }) => {
  const variants = {
    line: 'h-4 w-full',
    title: 'h-6 w-2/3',
    card: 'h-40 w-full',
    avatar: 'h-10 w-10 rounded-full'
  };

  return (
    <div
      className={`animate-pulse rounded-xl bg-slate-200/70 dark:bg-slate-800/70 ${variants[variant] || variants.line} ${className}`}
      aria-hidden="true"
    />
  );
};

export const SkeletonGroup = ({ count = 3, className = '' }) => {
  return (
    <div className={`space-y-3 ${className}`}>
      {Array.from({ length: count }).map((_, index) => (
        <Skeleton key={index} />
      ))}
    </div>
  );
};

export default Skeleton;
