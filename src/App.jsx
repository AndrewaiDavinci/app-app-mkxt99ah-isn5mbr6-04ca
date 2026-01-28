import React, { useEffect, useCallback } from 'react';
import GameBoard from './components/GameBoard';
import { useGameLogic } from './hooks/useGameLogic';
import Play from 'lucide-react/dist/esm/icons/play';
import Pause from 'lucide-react/dist/esm/icons/pause';
import RotateCcw from 'lucide-react/dist/esm/icons/rotate-ccw';
import ArrowUp from 'lucide-react/dist/esm/icons/arrow-up';
import ArrowDown from 'lucide-react/dist/esm/icons/arrow-down';
import ArrowLeft from 'lucide-react/dist/esm/icons/arrow-left';
import ArrowRight from 'lucide-react/dist/esm/icons/arrow-right';

export default function App() {
  const { 
    grid, activePiece, score, gameOver, isPaused, 
    setIsPaused, resetGame, move, rotate 
  } = useGameLogic();

  const handleKeyDown = useCallback((e) => {
    if (gameOver) return;
    
    switch (e.key) {
      case 'ArrowLeft': move({ x: -1, y: 0 }); break;
      case 'ArrowRight': move({ x: 1, y: 0 }); break;
      case 'ArrowDown': move({ x: 0, y: 1 }); break;
      case 'ArrowUp': rotate(); break;
      case ' ': move({ x: 0, y: 1 }); break; // Quick drop feel
      case 'p': setIsPaused(prev => !prev); break;
      default: break;
    }
  }, [move, rotate, gameOver, setIsPaused]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  return (
    <div className="min-h-screen bg-[#0f172a] text-white flex flex-col items-center justify-center p-4 font-sans selection:bg-cyan-500/30">
      <div className="max-w-4xl w-full grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left Sidebar: Stats */}
        <div className="space-y-6 order-2 lg:order-1">
          <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700 backdrop-blur-md">
            <h2 className="text-slate-400 text-sm font-bold uppercase tracking-widest mb-1">현재 점수</h2>
            <div className="text-4xl font-black text-cyan-400 drop-shadow-[0_0_8px_rgba(34,211,238,0.5)]">
              {score.toLocaleString()}
            </div>
          </div>
          
          <div className="bg-slate-800/40 p-6 rounded-2xl border border-slate-700 backdrop-blur-md hidden lg:block">
            <h3 className="text-slate-400 text-sm font-bold uppercase tracking-widest mb-4">조작법</h3>
            <ul className="space-y-3 text-sm text-slate-300">
              <li className="flex items-center gap-2"><ArrowUp size={16} className="text-d946ef" /> 방향키 위: 회전</li>
              <li className="flex items-center gap-2"><ArrowLeft size={16} /> 좌우 방향키: 이동</li>
              <li className="flex items-center gap-2"><ArrowDown size={16} /> 방향키 아래: 하강</li>
              <li className="flex items-center gap-2"><div className="px-1.5 py-0.5 border border-slate-600 rounded text-[10px]">P</div> 일시정지</li>
            </ul>
          </div>
        </div>

        {/* Center: Game Board */}
        <div className="flex flex-col items-center order-1 lg:order-2">
          <h1 className="text-5xl font-black mb-8 italic tracking-tighter">
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-fuchsia-500">NEON</span>
            <span className="text-white ml-2">TETRIS</span>
          </h1>
          
          <div className="relative">
            <GameBoard grid={grid} activePiece={activePiece} />
            
            {(gameOver || isPaused || !activePiece) && (
              <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center rounded-xl z-10 animate-in fade-in duration-300">
                {gameOver ? (
                  <>
                    <h2 className="text-4xl font-black text-rose-500 mb-2">게임 종료</h2>
                    <p className="text-slate-400 mb-6">최종 점수: {score}</p>
                    <button 
                      onClick={resetGame}
                      className="group flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 px-8 py-3 rounded-full font-bold transition-all hover:scale-105 active:scale-95"
                    >
                      <RotateCcw size={20} className="group-hover:rotate-180 transition-transform duration-500" />
                      다시 시작
                    </button>
                  </>
                ) : isPaused ? (
                  <>
                    <h2 className="text-4xl font-black text-cyan-400 mb-6">일시 정지</h2>
                    <button 
                      onClick={() => setIsPaused(false)}
                      className="flex items-center gap-2 bg-fuchsia-500 hover:bg-fuchsia-400 text-white px-8 py-3 rounded-full font-bold transition-all hover:scale-105 active:scale-95"
                    >
                      <Play size={20} fill="currentColor" />
                      계속하기
                    </button>
                  </>
                ) : (
                  <button 
                    onClick={resetGame}
                    className="flex items-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 px-10 py-4 rounded-full text-xl font-black transition-all hover:scale-105 active:scale-95 shadow-[0_0_20px_rgba(34,211,238,0.4)]"
                  >
                    게임 시작
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar: Mobile Controls & Extra */}
        <div className="lg:hidden flex justify-center gap-4 order-3 mt-4">
          <button onClick={() => move({ x: -1, y: 0 })} className="p-4 bg-slate-800 rounded-xl active:bg-slate-700 transition-colors"><ArrowLeft /></button>
          <button onClick={() => rotate()} className="p-4 bg-slate-800 rounded-xl active:bg-slate-700 transition-colors"><RotateCcw /></button>
          <button onClick={() => move({ x: 0, y: 1 })} className="p-4 bg-slate-800 rounded-xl active:bg-slate-700 transition-colors"><ArrowDown /></button>
          <button onClick={() => move({ x: 1, y: 0 })} className="p-4 bg-slate-800 rounded-xl active:bg-slate-700 transition-colors"><ArrowRight /></button>
        </div>
      </div>
      
      <footer className="mt-12 text-slate-500 text-xs font-medium tracking-widest uppercase">
        Neon Tetris Challenge &copy; 2024
      </footer>
    </div>
  );
}