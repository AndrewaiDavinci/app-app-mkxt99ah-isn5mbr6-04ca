import { useState, useCallback, useEffect, useRef } from 'react';
import { COLS, ROWS, getRandomTetromino, INITIAL_DROP_SPEED, SPEED_INCREMENT, MIN_DROP_SPEED } from '../lib/constants';

export function useGameLogic() {
  const [grid, setGrid] = useState(() => Array.from({ length: ROWS }, () => Array(COLS).fill(0)));
  const [activePiece, setActivePiece] = useState(null);
  const [score, setScore] = useState(0);
  const [gameOver, setGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [dropTime, setDropTime] = useState(null);

  const checkCollision = useCallback((piece, pos, newGrid = grid) => {
    for (let y = 0; y < piece.shape.length; y++) {
      for (let x = 0; x < piece.shape[y].length; x++) {
        if (piece.shape[y][x] !== 0) {
          const newX = pos.x + x;
          const newY = pos.y + y;
          if (
            newX < 0 || 
            newX >= COLS || 
            newY >= ROWS ||
            (newY >= 0 && newGrid[newY][newX] !== 0)
          ) {
            return true;
          }
        }
      }
    }
    return false;
  }, [grid]);

  const spawnPiece = useCallback(() => {
    const piece = getRandomTetromino();
    const pos = { x: Math.floor(COLS / 2) - 1, y: 0 };
    if (checkCollision(piece, pos)) {
      setGameOver(true);
      setDropTime(null);
    } else {
      setActivePiece({ ...piece, pos });
    }
  }, [checkCollision]);

  const resetGame = useCallback(() => {
    setGrid(Array.from({ length: ROWS }, () => Array(COLS).fill(0)));
    setScore(0);
    setGameOver(false);
    setIsPaused(false);
    setDropTime(INITIAL_DROP_SPEED);
    spawnPiece();
  }, [spawnPiece]);

  const rotate = useCallback(() => {
    if (!activePiece || isPaused) return;
    const rotatedShape = activePiece.shape[0].map((_, i) =>
      activePiece.shape.map(row => row[i]).reverse()
    );
    const newPiece = { ...activePiece, shape: rotatedShape };
    if (!checkCollision(newPiece, activePiece.pos)) {
      setActivePiece(newPiece);
    }
  }, [activePiece, checkCollision, isPaused]);

  const move = useCallback((dir) => {
    if (!activePiece || isPaused) return;
    const newPos = { x: activePiece.pos.x + dir.x, y: activePiece.pos.y + dir.y };
    if (!checkCollision(activePiece, newPos)) {
      setActivePiece(prev => ({ ...prev, pos: newPos }));
      return true;
    }
    if (dir.y > 0) {
      // Lock piece
      const newGrid = grid.map(row => [...row]);
      activePiece.shape.forEach((row, y) => {
        row.forEach((value, x) => {
          if (value !== 0) {
            const gridY = activePiece.pos.y + y;
            const gridX = activePiece.pos.x + x;
            if (gridY >= 0) newGrid[gridY][gridX] = activePiece.color;
          }
        });
      });

      // Clear lines
      let linesCleared = 0;
      const filteredGrid = newGrid.filter(row => {
        const isFull = row.every(cell => cell !== 0);
        if (isFull) linesCleared++;
        return !isFull;
      });
      
      while (filteredGrid.length < ROWS) {
        filteredGrid.unshift(Array(COLS).fill(0));
      }

      setGrid(filteredGrid);
      if (linesCleared > 0) {
        setScore(prev => prev + (linesCleared * 100) * linesCleared);
        setDropTime(prev => Math.max(MIN_DROP_SPEED, prev - SPEED_INCREMENT));
      }
      spawnPiece();
    }
    return false;
  }, [activePiece, grid, checkCollision, spawnPiece, isPaused]);

  useEffect(() => {
    if (!dropTime || isPaused || gameOver) return;
    const interval = setInterval(() => move({ x: 0, y: 1 }), dropTime);
    return () => clearInterval(interval);
  }, [dropTime, move, isPaused, gameOver]);

  return { grid, activePiece, score, gameOver, isPaused, setIsPaused, resetGame, move, rotate };
}