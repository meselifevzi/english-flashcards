import React, { useState, useEffect, useCallback } from 'react';
import LevelBadge from './LevelBadge';

const SpeakerIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    className="h-5 w-5"
    viewBox="0 0 20 20"
    fill="currentColor"
    aria-hidden="true"
  >
    <path
      fillRule="evenodd"
      d="M9.383 3.076A1 1 0 0110 4v12a1 1 0 01-1.707.707L4.586 13H2a1 1 0 01-1-1V8a1 1 0 011-1h2.586l3.707-3.707a1 1 0 011.09-.217zM14.657 2.929a1 1 0 011.414 0A9.972 9.972 0 0119 10a9.972 9.972 0 01-2.929 7.071 1 1 0 01-1.414-1.414A7.971 7.971 0 0017 10c0-2.21-.894-4.208-2.343-5.657a1 1 0 010-1.414zm-2.829 2.828a1 1 0 011.415 0A5.983 5.983 0 0115 10a5.984 5.984 0 01-1.757 4.243 1 1 0 01-1.415-1.415A3.984 3.984 0 0013 10a3.983 3.983 0 00-1.172-2.828 1 1 0 010-1.415z"
      clipRule="evenodd"
    />
  </svg>
);

const Card = ({
  word,
  level,
  pronunciation,
  meaning,
  example,
  example_tr,
  cardNumber,
}) => {
  const [showMeaning, setShowMeaning] = useState(false);
  const [showExampleTranslation, setShowExampleTranslation] = useState(false);
  const [speakingTarget, setSpeakingTarget] = useState(null);

  // Reset revealed translations and cancel active speech whenever the card changes
  useEffect(() => {
    setShowMeaning(false);
    setShowExampleTranslation(false);
    setSpeakingTarget(null);

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }

    return () => {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, [word, cardNumber]);

  const handleSpeak = useCallback((text, target) => {
    if (!text) return;

    try {
      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        console.error('Speech synthesis is not supported in this browser');
        return;
      }

      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      utterance.rate = 0.78;
      utterance.pitch = 1;
      utterance.volume = 1;

      utterance.onstart = () => setSpeakingTarget(target);
      utterance.onend = () => setSpeakingTarget(null);
      utterance.onerror = (event) => {
        setSpeakingTarget(null);
        if (event?.error !== 'canceled' && event?.error !== 'interrupted') {
          console.error('Speech synthesis error:', event?.error || event);
        }
      };

      window.speechSynthesis.speak(utterance);
    } catch (error) {
      setSpeakingTarget(null);
      console.error('Speech synthesis error:', error?.message || error);
    }
  }, []);

  return (
    <article
      className="bg-card-light dark:bg-card-dark p-5 sm:p-6 md:p-7 rounded-2xl shadow-lg
        mx-auto w-full max-w-[540px] min-h-[330px] sm:min-h-[350px] flex flex-col justify-between
        transition-all duration-300 ease-in-out border border-gray-200/80 dark:border-gray-700/80"
    >
      {/* Top metadata row: prevents badge from colliding with long words */}
      <div className="flex items-center justify-between gap-2 mb-4">
        <span className="text-xs sm:text-sm font-medium text-secondary-light dark:text-secondary-dark">
          {cardNumber ? `#${cardNumber}` : ''}
        </span>
        <LevelBadge level={level} />
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col items-center justify-center text-center">
        {/* Word + Pronunciation speaker */}
        <div className="flex items-center justify-center gap-2 max-w-full mb-2">
          <button
            type="button"
            onClick={() => handleSpeak(word, 'word')}
            aria-label={`Telaffuzu dinle: ${word}`}
            title="Telaffuzu dinle"
            className={`shrink-0 p-2 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-accent-light dark:focus:ring-accent-dark ${
              speakingTarget === 'word'
                ? 'bg-blue-100 dark:bg-blue-900/50 text-accent-light dark:text-accent-dark'
                : 'text-secondary-light dark:text-secondary-dark hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-accent-light dark:hover:text-accent-dark'
            }`}
          >
            <SpeakerIcon />
          </button>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold text-primary-light dark:text-primary-dark tracking-tight break-words">
            {word}
          </h2>
          {/* Invisible spacer matching button width to keep the word visually centered */}
          <span className="w-9 shrink-0 hidden sm:inline-block" aria-hidden="true" />
        </div>

        {/* Phonetic pronunciation */}
        {pronunciation && (
          <p className="italic text-sm sm:text-base md:text-lg text-secondary-light dark:text-secondary-dark mb-5">
            {pronunciation}
          </p>
        )}

        {/* Turkish meaning: hover to peek on desktop, click/tap to toggle on any device */}
        <div className="w-full mb-5">
          <button
            type="button"
            onClick={() => setShowMeaning((prev) => !prev)}
            aria-pressed={showMeaning}
            title={showMeaning ? 'Anlamı gizle' : 'Anlamı göster'}
            className="group w-full px-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800/70
              border border-gray-200/70 dark:border-gray-700/70
              hover:border-accent-light/50 dark:hover:border-accent-dark/50
              transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-accent-light dark:focus:ring-accent-dark"
          >
            <span
              className={`block text-lg sm:text-xl md:text-2xl font-semibold leading-snug
                text-primary-light dark:text-primary-dark transition-all duration-300 ease-in-out select-none ${
                  showMeaning ? 'blur-0' : 'blur-[5px] group-hover:blur-0'
                }`}
            >
              {meaning}
            </span>
          </button>
        </div>

        {/* Example sentence & Turkish translation in normal flow (zero overlap) */}
        {example && (
          <div className="w-full pt-4 border-t border-gray-200/80 dark:border-gray-700/80 space-y-3">
            <div className="flex items-start justify-center gap-2">
              <button
                type="button"
                onClick={() => handleSpeak(example, 'example')}
                aria-label="Örnek cümleyi dinle"
                title="Örnek cümleyi dinle"
                className={`shrink-0 mt-0.5 p-1.5 rounded-full transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-accent-light dark:focus:ring-accent-dark ${
                  speakingTarget === 'example'
                    ? 'bg-blue-100 dark:bg-blue-900/50 text-accent-light dark:text-accent-dark'
                    : 'text-secondary-light dark:text-secondary-dark hover:bg-gray-100 dark:hover:bg-gray-700 hover:text-accent-light dark:hover:text-accent-dark'
                }`}
              >
                <SpeakerIcon />
              </button>
              <p className="text-secondary-light dark:text-secondary-dark text-sm sm:text-base md:text-lg italic leading-relaxed text-left sm:text-center">
                &ldquo;{example}&rdquo;
              </p>
            </div>

            {example_tr && (
              <button
                type="button"
                translate="no"
                onClick={() => setShowExampleTranslation((prev) => !prev)}
                aria-pressed={showExampleTranslation}
                title={showExampleTranslation ? 'Çeviriyi gizle' : 'Çeviriyi göster'}
                className="group w-full px-3.5 py-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/50
                  border border-blue-200/80 dark:border-blue-800/70
                  hover:border-blue-400 dark:hover:border-blue-600
                  transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-accent-light dark:focus:ring-accent-dark"
              >
                <span
                  className={`block text-sm sm:text-base font-medium leading-relaxed
                    text-blue-900 dark:text-blue-100 transition-all duration-300 ease-in-out select-none ${
                      showExampleTranslation ? 'blur-0' : 'blur-[4px] group-hover:blur-0'
                    }`}
                >
                  {example_tr}
                </span>
              </button>
            )}
          </div>
        )}
      </div>
    </article>
  );
};

export default Card;
