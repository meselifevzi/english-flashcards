import React from 'react';

const LEVEL_COLORS = {
  A1: 'bg-green-600 dark:bg-green-600',
  A2: 'bg-emerald-600 dark:bg-emerald-600',
  B1: 'bg-blue-600 dark:bg-blue-600',
  B2: 'bg-indigo-600 dark:bg-indigo-600',
  C1: 'bg-purple-600 dark:bg-purple-600',
  C2: 'bg-violet-600 dark:bg-violet-600',
};

const LevelBadge = ({ level }) => {
  const bgClass = LEVEL_COLORS[level] || 'bg-gray-600 dark:bg-gray-600';

  return (
    <span
      className={`${bgClass} inline-flex items-center justify-center text-white px-2.5 py-0.5 rounded-full text-xs sm:text-sm font-semibold tracking-wide shadow-sm transition-colors duration-200`}
    >
      {level}
    </span>
  );
};

export default LevelBadge;
