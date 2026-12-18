import React from 'react';

const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const ACTIVE_LEVEL_STYLES = {
  A1: 'bg-green-600 text-white border-green-600 shadow-sm',
  A2: 'bg-emerald-600 text-white border-emerald-600 shadow-sm',
  B1: 'bg-blue-600 text-white border-blue-600 shadow-sm',
  B2: 'bg-indigo-600 text-white border-indigo-600 shadow-sm',
  C1: 'bg-purple-600 text-white border-purple-600 shadow-sm',
  C2: 'bg-violet-600 text-white border-violet-600 shadow-sm',
};

const LevelFilter = ({
  selectedLevels,
  onLevelChange,
  darkMode,
  onDarkModeToggle,
  onRandomTenCards,
  randomMode,
}) => {
  return (
    <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3 mb-4 sm:mb-5">
      <button
        type="button"
        onClick={onRandomTenCards}
        aria-pressed={randomMode}
        className={`order-1 px-4 py-2 rounded-lg text-sm font-semibold text-white transition-all duration-200 active:scale-95 focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-2 dark:focus:ring-offset-background-dark ${
          randomMode
            ? 'bg-gradient-to-r from-emerald-600 to-teal-600 ring-2 ring-emerald-400/80 shadow-md'
            : 'bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 hover:shadow-md'
        }`}
      >
        {randomMode ? 'Random 10 • Aktif' : 'Random 10'}
      </button>

      <div
        role="group"
        aria-label="Seviye filtresi"
        className="order-3 sm:order-2 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 w-full sm:w-auto"
      >
        {LEVELS.map((level) => {
          const isSelected = !randomMode && selectedLevels.includes(level);
          return (
            <button
              key={level}
              type="button"
              onClick={() => onLevelChange(level)}
              aria-pressed={isSelected}
              className={`min-w-[42px] px-3 py-1.5 rounded-lg text-sm font-semibold border transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-accent-light dark:focus:ring-accent-dark ${
                isSelected
                  ? ACTIVE_LEVEL_STYLES[level]
                  : 'bg-card-light dark:bg-card-dark text-secondary-light dark:text-secondary-dark border-gray-300 dark:border-gray-600 hover:border-gray-400 dark:hover:border-gray-500 hover:text-primary-light dark:hover:text-primary-dark opacity-75 hover:opacity-100'
              }`}
            >
              {level}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={onDarkModeToggle}
        aria-label={darkMode ? 'Aydınlık moda geç' : 'Karanlık moda geç'}
        title={darkMode ? 'Aydınlık mod' : 'Karanlık mod'}
        className="order-2 sm:order-3 inline-flex items-center justify-center w-10 h-9 rounded-lg text-base bg-card-light dark:bg-card-dark text-primary-light dark:text-primary-dark border border-gray-300 dark:border-gray-600 hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-accent-light dark:focus:ring-accent-dark"
      >
        <span aria-hidden="true">{darkMode ? '🌞' : '🌙'}</span>
      </button>
    </div>
  );
};

export default LevelFilter;
