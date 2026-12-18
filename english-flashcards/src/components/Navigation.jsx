import React from 'react';

const Navigation = ({
  onNext,
  onPrevious,
  disableNext,
  disablePrevious,
  nextLabel = 'Next',
}) => {
  return (
    <div className="flex items-center justify-center gap-3 sm:gap-4 mt-5">
      <button
        type="button"
        onClick={onPrevious}
        disabled={disablePrevious}
        className={`min-w-[118px] px-5 py-2.5 rounded-xl font-medium text-sm sm:text-base transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 dark:focus:ring-offset-background-dark ${
          disablePrevious
            ? 'bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed'
            : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 hover:shadow-md active:scale-95'
        }`}
      >
        ← Previous
      </button>
      <button
        type="button"
        onClick={onNext}
        disabled={disableNext}
        className={`min-w-[118px] px-5 py-2.5 rounded-xl font-medium text-sm sm:text-base transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2 dark:focus:ring-offset-background-dark ${
          disableNext
            ? 'bg-gray-200 dark:bg-gray-700 text-gray-400 dark:text-gray-500 cursor-not-allowed'
            : 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white hover:from-blue-700 hover:to-indigo-700 hover:shadow-md active:scale-95'
        }`}
      >
        {nextLabel}
      </button>
    </div>
  );
};

export default Navigation;
