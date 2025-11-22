
import React, { useState, useEffect, useCallback, useRef } from 'react';
import { GameItem, GameState } from './types';
import { audioService } from './services/audioService';
import { Card } from './components/Card';
import { motion, AnimatePresence } from 'framer-motion';

// Configuration
const SOUND_CARDS: GameItem[] = [
  { id: 0, name: 'Low C', frequency: 261.63 }, // C4
  { id: 1, name: 'E', frequency: 329.63 }, // E4
  { id: 2, name: 'G', frequency: 392.00 }, // G4
  { id: 3, name: 'High C', frequency: 523.25 }, // C5
];

const WIN_THRESHOLD = 3; // Wins needed to increase level

const App: React.FC = () => {
  // State
  const [gameState, setGameState] = useState<GameState>('IDLE');
  const [sequence, setSequence] = useState<number[]>([]);
  const [playerStep, setPlayerStep] = useState<number>(0);
  const [activeCardId, setActiveCardId] = useState<number | null>(null);
  const [difficulty, setDifficulty] = useState<number>(1);
  const [consecutiveWins, setConsecutiveWins] = useState<number>(0);
  const [errorCardId, setErrorCardId] = useState<number | null>(null);
  
  // Refs for handling timeouts to prevent memory leaks
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);

  // Clear all pending timeouts
  const clearTimeouts = () => {
    timeoutsRef.current.forEach(clearTimeout);
    timeoutsRef.current = [];
  };

  useEffect(() => {
    return () => clearTimeouts();
  }, []);

  // Generate a sequence based on current difficulty
  const generateSequence = useCallback((length: number) => {
    const newSequence = [];
    for (let i = 0; i < length; i++) {
      const randomIndex = Math.floor(Math.random() * 4);
      newSequence.push(SOUND_CARDS[randomIndex].id);
    }
    return newSequence;
  }, []);

  // Play a single card's effect
  const activateCard = useCallback((id: number, duration = 1000) => {
    const item = SOUND_CARDS.find(v => v.id === id);
    if (item) {
      setActiveCardId(id);
      audioService.playTone(item.frequency, duration / 1000);
      
      const timeout = setTimeout(() => {
        setActiveCardId(null);
      }, duration);
      timeoutsRef.current.push(timeout);
    }
  }, []);

  // Play the entire sequence for demonstration
  const playSequence = useCallback(async (seq: number[]) => {
    setGameState('DEMO');
    setActiveCardId(null);
    setErrorCardId(null);
    
    // Initial pause before starting
    await new Promise(resolve => {
      const t = setTimeout(resolve, 800);
      timeoutsRef.current.push(t);
    });

    let delay = 0;
    const noteDuration = 1000;
    const gap = 500;

    seq.forEach((id, index) => {
      const t = setTimeout(() => {
        activateCard(id, noteDuration);
        
        // If this is the last note, switch to input mode after it finishes
        if (index === seq.length - 1) {
          const endT = setTimeout(() => {
            setGameState('INPUT');
          }, noteDuration);
          timeoutsRef.current.push(endT);
        }
      }, delay);
      timeoutsRef.current.push(t);
      
      delay += noteDuration + gap;
    });
  }, [activateCard]);

  // Start a new round
  const startRound = useCallback(() => {
    audioService.init();
    const newSequence = generateSequence(difficulty);
    setSequence(newSequence);
    setPlayerStep(0);
    playSequence(newSequence);
  }, [difficulty, generateSequence, playSequence]);

  // Handle User Click
  const handleCardClick = (id: number) => {
    if (gameState !== 'INPUT') return;

    // Play sound immediately for feedback
    activateCard(id, 600);

    const expectedId = sequence[playerStep];

    if (id === expectedId) {
      // Correct
      if (playerStep + 1 === sequence.length) {
        // Sequence Complete
        handleSuccess();
      } else {
        // Advance step
        setPlayerStep(prev => prev + 1);
      }
    } else {
      // Incorrect
      handleError(id);
    }
  };

  const handleSuccess = () => {
    setGameState('SUCCESS');
    // Play pleasant arpeggio
    const t1 = setTimeout(() => {
        audioService.playSuccessChord();
    }, 600);
    timeoutsRef.current.push(t1);

    const newConsecutiveWins = consecutiveWins + 1;
    setConsecutiveWins(newConsecutiveWins);

    // Determine next difficulty
    let nextDifficulty = difficulty;
    if (newConsecutiveWins >= WIN_THRESHOLD) {
      nextDifficulty += 1;
      setConsecutiveWins(0); // Reset counter after level up
    }

    setDifficulty(nextDifficulty);

    // Auto start next round
    const t2 = setTimeout(() => {
      startRound();
    }, 2500);
    timeoutsRef.current.push(t2);
  };

  const handleError = (clickedId: number) => {
    setGameState('ERROR');
    setErrorCardId(clickedId);
    audioService.playErrorSound();

    // Reset difficulty logic (Scaffolding)
    setDifficulty(1); 
    setConsecutiveWins(0);

    // Replay sequence after delay
    const t = setTimeout(() => {
      startRound(); // Start over with difficulty 1
    }, 2000);
    timeoutsRef.current.push(t);
  };

  // Intro Screen
  if (gameState === 'IDLE') {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-montessori-bg p-6">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="text-center max-w-md"
        >
          <h1 className="text-4xl md:text-5xl font-light text-montessori-text mb-8 tracking-wide">
            Forest Echoes
          </h1>
          <p className="text-montessori-text/70 mb-12 text-lg font-light leading-relaxed">
            Listen. Remember. Echo.
          </p>
          <button
            onClick={startRound}
            className="px-10 py-4 bg-white border border-montessori-text/10 rounded-full 
                     shadow-lg text-montessori-text text-xl hover:bg-montessori-text hover:text-white
                     transition-all duration-500 ease-out outline-none"
          >
            Start Listening
          </button>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-montessori-bg flex flex-col items-center justify-center p-4 relative overflow-hidden">
      
      {/* Subtle Status Indicator */}
      <div className="absolute top-12 text-montessori-text/40 text-sm tracking-widest font-medium uppercase">
        {gameState === 'DEMO' && "Listen..."}
        {gameState === 'INPUT' && "Your turn"}
        {gameState === 'SUCCESS' && "Wonderful"}
        {gameState === 'ERROR' && "Try again"}
      </div>

      {/* Game Grid */}
      <div className="w-full max-w-md aspect-square p-4">
        <div className="grid grid-cols-2 gap-6 md:gap-8 w-full h-full">
          {SOUND_CARDS.map((item) => (
            <Card
              key={item.id}
              item={item}
              isActive={activeCardId === item.id}
              isError={errorCardId === item.id}
              onClick={handleCardClick}
              disabled={gameState !== 'INPUT'}
            />
          ))}
        </div>
      </div>

      {/* Success Overlay Effect */}
      <AnimatePresence>
        {gameState === 'SUCCESS' && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 pointer-events-none flex items-center justify-center"
          >
            <div className="w-[150vw] h-[150vw] bg-green-500/5 rounded-full blur-3xl" />
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
};

export default App;