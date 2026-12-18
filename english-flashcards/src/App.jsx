import React, { useState, useEffect } from 'react';
import { Analytics } from '@vercel/analytics/react';
import CardContainer from './components/CardContainer';

const getInitialDarkMode = () => {
  try {
    const saved = localStorage.getItem('english-flashcards-dark-mode');
    if (saved !== null) {
      return saved === 'true';
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
  } catch {
    return false;
  }
};

const App = () => {
  const [darkMode, setDarkMode] = useState(getInitialDarkMode);

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    try {
      localStorage.setItem('english-flashcards-dark-mode', String(darkMode));
    } catch {
      // Ignore storage errors in restricted environments
    }
  }, [darkMode]);

  return (
    <div className="min-h-screen flex flex-col bg-background-light dark:bg-background-dark transition-colors duration-200">
      <main className="flex-1 flex flex-col items-center justify-center w-full max-w-4xl mx-auto px-4 py-4 sm:px-6 md:py-6">
        <header className="mb-4 md:mb-6 text-center">
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-primary-light dark:text-primary-dark">
            English Flashcards
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-secondary-light dark:text-secondary-dark">
            Kelimelerin anlamını görmek için bulanık alanların üzerine gelin veya dokunun
          </p>
        </header>

        <CardContainer
          darkMode={darkMode}
          onDarkModeToggle={() => setDarkMode((prev) => !prev)}
        />
      </main>

      <footer className="text-center py-4 px-4 text-sm text-secondary-light dark:text-secondary-dark transition-colors duration-200">
        Crafted with ✨ by Fevzi
      </footer>
      <Analytics />
    </div>
  );
};

export default App;
