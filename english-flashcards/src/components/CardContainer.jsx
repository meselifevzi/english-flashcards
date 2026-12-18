import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import Card from './Card';
import Navigation from './Navigation';
import LevelFilter from './LevelFilter';
import { useSupabase } from '../hooks/useSupabase';

const ALL_LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'];

const shuffleArray = (array) => {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
};

const CardContainer = ({ darkMode, onDarkModeToggle }) => {
  const [currentCard, setCurrentCard] = useState(0);
  const [selectedLevels, setSelectedLevels] = useState(ALL_LEVELS);
  const [showCompletionMessage, setShowCompletionMessage] = useState(false);
  const [randomMode, setRandomMode] = useState(false);
  const [randomCards, setRandomCards] = useState([]);
  const completionTimerRef = useRef(null);

  const { cards, loading, isFallback, fetchCards } = useSupabase();

  useEffect(() => {
    return () => {
      if (completionTimerRef.current) {
        clearTimeout(completionTimerRef.current);
      }
    };
  }, []);

  const filteredCards = useMemo(() => {
    const filtered = cards.filter((card) => selectedLevels.includes(card.level));
    return shuffleArray(filtered);
  }, [cards, selectedLevels]);

  const activeCards = randomMode ? randomCards : filteredCards;
  const safeIndex =
    activeCards.length > 0 ? Math.min(currentCard, activeCards.length - 1) : 0;

  const clearCompletionTimer = useCallback(() => {
    if (completionTimerRef.current) {
      clearTimeout(completionTimerRef.current);
      completionTimerRef.current = null;
    }
  }, []);

  const handleRandomTenCards = useCallback(() => {
    if (!cards.length) return;
    clearCompletionTimer();

    const picked = [];
    const pickedIds = new Set();

    // Pick up to 2 random cards per CEFR level
    ALL_LEVELS.forEach((level) => {
      const levelCards = shuffleArray(cards.filter((c) => c.level === level));
      levelCards.slice(0, 2).forEach((card) => {
        picked.push(card);
        pickedIds.add(card.id ?? `${card.word}-${card.card_number}`);
      });
    });

    // Shuffle across all levels first so C2 is not systematically excluded
    let selected = shuffleArray(picked).slice(0, 10);

    // If fewer than 10 cards were collected, top up from remaining cards
    if (selected.length < 10 && cards.length > selected.length) {
      const remaining = shuffleArray(
        cards.filter((card) => !pickedIds.has(card.id ?? `${card.word}-${card.card_number}`))
      );
      selected = shuffleArray([...selected, ...remaining.slice(0, 10 - selected.length)]);
    }

    setRandomCards(selected);
    setRandomMode(true);
    setShowCompletionMessage(false);
    setCurrentCard(0);
  }, [cards, clearCompletionTimer]);

  const handleNext = useCallback(() => {
    if (showCompletionMessage || !activeCards.length) return;

    if (randomMode) {
      if (safeIndex >= activeCards.length - 1) {
        setShowCompletionMessage(true);
        clearCompletionTimer();
        completionTimerRef.current = setTimeout(() => {
          setRandomMode(false);
          setRandomCards([]);
          setShowCompletionMessage(false);
          setSelectedLevels(ALL_LEVELS);
          setCurrentCard(0);
          completionTimerRef.current = null;
        }, 2200);
      } else {
        setCurrentCard(safeIndex + 1);
      }
    } else if (safeIndex < activeCards.length - 1) {
      setCurrentCard(safeIndex + 1);
    }
  }, [showCompletionMessage, activeCards.length, randomMode, safeIndex, clearCompletionTimer]);

  const handlePrevious = useCallback(() => {
    if (showCompletionMessage) return;
    if (safeIndex > 0) {
      setCurrentCard(safeIndex - 1);
    }
  }, [showCompletionMessage, safeIndex]);

  const handleLevelChange = useCallback(
    (level) => {
      clearCompletionTimer();
      setShowCompletionMessage(false);

      if (randomMode) {
        setRandomMode(false);
        setRandomCards([]);
        setSelectedLevels([level]);
        setCurrentCard(0);
        return;
      }

      setSelectedLevels((prev) => {
        if (prev.includes(level)) {
          if (prev.length === 1) return prev;
          return prev.filter((l) => l !== level);
        }
        return [...prev, level];
      });
      setCurrentCard(0);
    },
    [randomMode, clearCompletionTimer]
  );

  // Keyboard navigation (ArrowLeft / ArrowRight)
  useEffect(() => {
    const onKeyDown = (event) => {
      const tag = event.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      if (event.key === 'ArrowRight') {
        handleNext();
      } else if (event.key === 'ArrowLeft') {
        handlePrevious();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrevious]);

  if (loading) {
    return (
      <div className="w-full flex flex-col items-center justify-center py-16">
        <div
          className="h-10 w-10 rounded-full border-4 border-gray-300 dark:border-gray-600 border-t-accent-light dark:border-t-accent-dark animate-spin mb-4"
          role="status"
          aria-label="Yükleniyor"
        />
        <p className="text-sm sm:text-base text-secondary-light dark:text-secondary-dark">
          Kartlar yükleniyor...
        </p>
      </div>
    );
  }

  const card = activeCards[safeIndex];
  const isLastRandomCard = randomMode && safeIndex === activeCards.length - 1;
  const disableNext = showCompletionMessage || (!randomMode && safeIndex >= activeCards.length - 1);
  const disablePrevious = showCompletionMessage || safeIndex === 0;

  return (
    <div className="w-full">
      <LevelFilter
        selectedLevels={selectedLevels}
        onLevelChange={handleLevelChange}
        darkMode={darkMode}
        onDarkModeToggle={onDarkModeToggle}
        onRandomTenCards={handleRandomTenCards}
        randomMode={randomMode}
      />

      {isFallback && (
        <div
          role="status"
          className="max-w-[540px] mx-auto mb-4 px-4 py-2.5 rounded-xl bg-amber-50 dark:bg-amber-950/40
            border border-amber-200 dark:border-amber-800/70 flex flex-wrap items-center justify-between gap-2
            text-xs sm:text-sm text-amber-800 dark:text-amber-200"
        >
          <span>Sunucuya bağlanılamadı — çevrimdışı örnek kartlar gösteriliyor.</span>
          <button
            type="button"
            onClick={fetchCards}
            className="px-2.5 py-1 rounded-md font-semibold bg-amber-200/80 dark:bg-amber-800/70
              hover:bg-amber-300 dark:hover:bg-amber-700 text-amber-900 dark:text-amber-100 transition-colors"
          >
            Tekrar Dene
          </button>
        </div>
      )}

      {showCompletionMessage && (
        <div className="text-center mb-4" role="status" aria-live="polite">
          <div
            className="inline-block px-6 py-3 rounded-xl bg-green-100 dark:bg-green-900/70
              border border-green-300 dark:border-green-700
              text-green-800 dark:text-green-100 font-semibold text-sm sm:text-base md:text-lg
              shadow-sm transition-all duration-300 animate-fade-in"
          >
            Tebrikler! {activeCards.length} Kelimeyi tamamladınız 🎉
          </div>
        </div>
      )}

      {!card ? (
        <div className="max-w-[540px] mx-auto bg-card-light dark:bg-card-dark p-8 rounded-2xl shadow-md border border-gray-200/80 dark:border-gray-700/80 text-center">
          <p className="text-base sm:text-lg text-secondary-light dark:text-secondary-dark mb-4">
            Seçili seviyeler için kart bulunamadı.
          </p>
          <button
            type="button"
            onClick={() => {
              setRandomMode(false);
              setSelectedLevels(ALL_LEVELS);
              setCurrentCard(0);
            }}
            className="px-4 py-2 rounded-lg text-sm font-semibold bg-accent-light dark:bg-accent-dark text-white hover:opacity-90 transition-opacity"
          >
            Tüm Seviyeleri Göster
          </button>
        </div>
      ) : (
        <>
          <Card
            word={card.word}
            level={card.level}
            pronunciation={card.pronunciation}
            meaning={card.meaning}
            example={card.example_sentence}
            example_tr={card.example_sentence_tr}
            cardNumber={card.card_number ?? safeIndex + 1}
          />
          <Navigation
            onNext={handleNext}
            onPrevious={handlePrevious}
            disableNext={disableNext}
            disablePrevious={disablePrevious}
            nextLabel={isLastRandomCard ? 'Finish 🎉' : 'Next →'}
          />
          <div className="text-center mt-4 text-sm text-secondary-light dark:text-secondary-dark">
            {randomMode
              ? `Random Mode: ${safeIndex + 1} / ${activeCards.length} Cards`
              : `Showing card ${safeIndex + 1} of ${activeCards.length}`}
          </div>
        </>
      )}
    </div>
  );
};

export default CardContainer;
