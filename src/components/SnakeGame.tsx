import { useEffect, useRef, useState, useCallback } from 'react';
import { Point, GameState } from '../types';
import { motion, AnimatePresence } from 'motion/react';

const GRID_SIZE = 20;
const INITIAL_SPEED = 150;
const SPEED_INCREMENT = 2;
const MIN_SPEED = 60;

export default function SnakeGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [snake, setSnake] = useState<Point[]>([{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }]);
  const [food, setFood] = useState<Point>({ x: 5, y: 5 });
  const [direction, setDirection] = useState<Point>({ x: 0, y: -1 });
  const [nextDirection, setNextDirection] = useState<Point>({ x: 0, y: -1 });
  const [gameState, setGameState] = useState<GameState>({
    score: 0,
    highScore: parseInt(localStorage.getItem('snake-high-score') || '0'),
    isGameOver: false,
    isPaused: true,
  });
  const [speed, setSpeed] = useState(INITIAL_SPEED);

  const generateFood = useCallback((currentSnake: Point[]) => {
    let newFood;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      const isOnSnake = currentSnake.some(segment => segment.x === newFood!.x && segment.y === newFood!.y);
      if (!isOnSnake) break;
    }
    return newFood;
  }, []);

  const resetGame = () => {
    setSnake([{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }]);
    setDirection({ x: 0, y: -1 });
    setNextDirection({ x: 0, y: -1 });
    const newFood = generateFood([{ x: 10, y: 10 }, { x: 10, y: 11 }, { x: 10, y: 12 }]);
    setFood(newFood);
    setGameState(prev => ({ ...prev, score: 0, isGameOver: false, isPaused: false }));
    setSpeed(INITIAL_SPEED);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      switch (e.key) {
        case 'ArrowUp':
          if (direction.y === 0) setNextDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
          if (direction.y === 0) setNextDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
          if (direction.x === 0) setNextDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
          if (direction.x === 0) setNextDirection({ x: 1, y: 0 });
          break;
        case ' ':
          if (!gameState.isGameOver) {
            setGameState(prev => ({ ...prev, isPaused: !prev.isPaused }));
          } else {
            resetGame();
          }
          break;
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [direction, gameState.isGameOver]);

  useEffect(() => {
    if (gameState.isGameOver || gameState.isPaused) return;

    const moveSnake = () => {
      setSnake(prevSnake => {
        const head = prevSnake[0];
        const newHead = {
          x: (head.x + nextDirection.x + GRID_SIZE) % GRID_SIZE,
          y: (head.y + nextDirection.y + GRID_SIZE) % GRID_SIZE,
        };

        // Update current direction for next move check
        setDirection(nextDirection);

        // Check collision with self
        if (prevSnake.some(segment => segment.x === newHead.x && segment.y === newHead.y)) {
          setGameState(prev => {
            const newHighScore = Math.max(prev.score, prev.highScore);
            localStorage.setItem('snake-high-score', newHighScore.toString());
            return { ...prev, isGameOver: true, highScore: newHighScore };
          });
          return prevSnake;
        }

        const newSnake = [newHead, ...prevSnake];

        // Check food collision
        if (newHead.x === food.x && head.y === food.y || (newHead.x === food.x && newHead.y === food.y)) {
          setGameState(prev => ({ ...prev, score: prev.score + 10 }));
          setFood(generateFood(newSnake));
          setSpeed(prev => Math.max(MIN_SPEED, prev - SPEED_INCREMENT));
        } else {
          newSnake.pop();
        }

        return newSnake;
      });
    };

    const gameLoop = setInterval(moveSnake, speed);
    return () => clearInterval(gameLoop);
  }, [food, nextDirection, gameState.isGameOver, gameState.isPaused, speed, generateFood]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      const cellSize = canvas.width / GRID_SIZE;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw Grid (Subtle)
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
      ctx.lineWidth = 0.5;
      for (let i = 0; i <= GRID_SIZE; i++) {
        ctx.beginPath();
        ctx.moveTo(i * cellSize, 0);
        ctx.lineTo(i * cellSize, canvas.height);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i * cellSize);
        ctx.lineTo(canvas.width, i * cellSize);
        ctx.stroke();
      }

      // Draw Food
      ctx.shadowBlur = 15;
      ctx.shadowColor = '#ff00ff';
      ctx.fillStyle = '#ff00ff';
      ctx.beginPath();
      ctx.arc(
        food.x * cellSize + cellSize / 2,
        food.y * cellSize + cellSize / 2,
        cellSize / 3,
        0,
        Math.PI * 2
      );
      ctx.fill();

      // Draw Snake
      snake.forEach((segment, index) => {
        const isHead = index === 0;
        ctx.shadowBlur = isHead ? 20 : 10;
        ctx.shadowColor = '#00ffff';
        ctx.fillStyle = isHead ? '#00ffff' : 'rgba(0, 255, 255, 0.6)';
        
        const padding = 2;
        ctx.fillRect(
          segment.x * cellSize + padding,
          segment.y * cellSize + padding,
          cellSize - padding * 2,
          cellSize - padding * 2
        );
      });

      ctx.shadowBlur = 0;
    };

    draw();
  }, [snake, food]);

  return (
    <div className="relative h-full flex flex-col bg-black border-2 border-slate-800 rounded-3xl overflow-hidden group">
      {/* Grid Background */}
      <div 
        className="absolute inset-0 opacity-20 pointer-events-none" 
        style={{ backgroundImage: 'radial-gradient(#22d3ee 1px, transparent 1px)', backgroundSize: '24px 24px' }}
      ></div>
      
      {/* Score Header Integration */}
      <div className="relative z-10 flex justify-between w-full p-6 pb-0">
        <div className="bg-slate-900/50 border border-cyan-500/30 rounded-xl px-8 py-4 flex flex-col items-center backdrop-blur-md">
          <span className="text-[10px] uppercase text-cyan-400 font-black tracking-[0.2em] mb-1">Live_Score</span>
          <span 
            className="text-4xl font-digital leading-none text-white glitch"
            data-text={gameState.score.toLocaleString()}
          >
            {gameState.score.toLocaleString()}
          </span>
        </div>
        <div className="bg-slate-900/50 border border-fuchsia-500/30 rounded-xl px-8 py-4 flex flex-col items-center backdrop-blur-md">
          <span className="text-[10px] uppercase text-fuchsia-400 font-black tracking-[0.2em] mb-1">Peak_Buffer</span>
          <span 
            className="text-4xl font-digital leading-none text-white glitch"
            data-text={gameState.highScore.toLocaleString()}
          >
            {gameState.highScore.toLocaleString()}
          </span>
        </div>
      </div>

      <div className="relative flex-grow flex items-center justify-center p-4">
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          className="max-w-full aspect-square relative z-10"
          style={{ width: 'min(70vh, 400px)', height: 'min(70vh, 400px)' }}
        />

        <AnimatePresence>
          {(gameState.isPaused || gameState.isGameOver) && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 z-20 bg-black/80 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center"
            >
              {gameState.isGameOver ? (
                <>
                  <h2 className="text-5xl font-black text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-fuchsia-500 mb-2 uppercase italic tracking-tighter">System Failure</h2>
                  <p className="text-slate-500 mb-8 font-mono uppercase tracking-[0.3em] text-xs">Core Integrity: 0%</p>
                  <button
                    onClick={resetGame}
                    className="px-8 py-3 bg-white text-black font-black rounded-xl hover:scale-105 active:scale-95 transition-transform uppercase tracking-widest text-xs"
                  >
                    Reboot_Pulse
                  </button>
                </>
              ) : (
                <>
                  <h2 className="text-4xl font-black text-white/90 mb-6 uppercase italic tracking-tighter">Signal Suspended</h2>
                  <button
                    onClick={() => setGameState(prev => ({ ...prev, isPaused: false }))}
                    className="px-10 py-4 bg-cyan-500 text-black font-black rounded-xl shadow-[0_0_30px_rgba(6,182,212,0.3)] hover:shadow-[0_0_40px_rgba(6,182,212,0.5)] transition-all uppercase tracking-widest text-xs"
                  >
                    Resume_Stream
                  </button>
                  <p className="mt-8 text-slate-600 text-[10px] font-mono uppercase tracking-[0.2em]">Press SPACE to Toggle</p>
                </>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Game Input Hints */}
      <div className="relative z-10 p-6 pt-0 flex gap-4 text-[10px] text-slate-600 uppercase font-mono">
        <span className="px-2 py-1 bg-slate-900 border border-slate-800 rounded">ARROWS TO SYNC</span>
        <span className="px-2 py-1 bg-slate-900 border border-slate-800 rounded">SPACE TO CYCLE</span>
      </div>
    </div>
  );
}
