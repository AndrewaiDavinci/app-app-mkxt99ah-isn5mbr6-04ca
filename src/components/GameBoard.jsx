import React, { useMemo } from 'react';
import { cn } from '../lib/utils';
import { COLS, ROWS } from '../lib/constants';

export default function GameBoard({ grid, activePiece }) {
  const renderedGrid = useMemo(() => {
    const displayGrid = grid.map(row => [...row]);
    if (activePiece) {
      activePiece.shape.forEach((row, y) => {
        row.forEach((value, x) => {
          if (value !== 0) {
            const gridY = activePiece.pos.y + y;
            const gridX = activePiece.pos.x + x;
            if (gridY >= 0 && gridY < ROWS && gridX >= 0 && gridX < COLS) {
              displayGrid[gridY][gridX] = activePiece.color;
            }
          }
        });
      });
    }
    return displayGrid;
  }, [grid, activePiece]);

  return (
    <div className="relative p-1 bg-slate-800/50 rounded-xl border-2 border-slate-700 shadow-2xl overflow-hidden backdrop-blur-sm">
      <div className="grid grid-cols-10 gap-1 bg-slate-900/80 p-1">
        {renderedGrid.map((row, y) => 
          row.map((cell, x) => (
            <div
              key={`${y}-${x}`}
              className={cn(
                "w-6 h-6 sm:w-8 sm:h-8 rounded-sm transition-all duration-200",
                cell ? cell : "bg-slate-900/40 border border-slate-800/50"
              )}
            />
          ))
        )}
      </div>
      
      {/* Background Grid Lines Overlay */}
      <div className="absolute inset-0 pointer-events-none grid grid-cols-10 grid-rows-20 gap-1 p-2 opacity-10">
        {Array.from({ length: 200 }).map((_, i) => (
          <div key={i} className="border border-cyan-500/20" />
        ))}
      </div>
    </div>
  );
}