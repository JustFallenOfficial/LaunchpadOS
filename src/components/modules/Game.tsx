import { useEffect, useState, useRef } from "react";
import { LaunchpadColor } from "../../types";

interface GameProps {
  updateGrid: (x: number, y: number, color: LaunchpadColor) => void;
}

type Point = { x: number; y: number };

export function GameModule({ updateGrid }: GameProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [score, setScore] = useState(0);

  const snakeRef = useRef<Point[]>([{ x: 3, y: 3 }, { x: 2, y: 3 }]);
  const directionRef = useRef<Point>({ x: 1, y: 0 });
  const foodRef = useRef<Point>({ x: 5, y: 5 });
  const isGameOverRef = useRef(false);
  const gameLoopRef = useRef<number>();
  
  const startGame = () => {
    snakeRef.current = [{ x: 3, y: 3 }, { x: 2, y: 3 }];
    directionRef.current = { x: 1, y: 0 };
    foodRef.current = { x: 6, y: 3 };
    isGameOverRef.current = false;
    setScore(0);
    setIsPlaying(true);
  };

  useEffect(() => {
    // Top row buttons for controls (Up, Down, Left, Right)
    // Map: x=3 (Up), x=4 (Down), x=2 (Left), x=5 (Right)
    const handleMidiDown = (e: any) => {
      const { x, y } = e.detail;
      
      if (!isPlaying) {
         if (x === 8 && y === 0) startGame();
         return;
      }
      
      const dir = directionRef.current;
      
      // Top row arrows for control
      if (y === -1) {
         if (x === 3 && dir.y !== 1) directionRef.current = { x: 0, y: -1 }; // UP
         if (x === 4 && dir.y !== -1) directionRef.current = { x: 0, y: 1 }; // DOWN
         if (x === 2 && dir.x !== 1) directionRef.current = { x: -1, y: 0 }; // LEFT
         if (x === 5 && dir.x !== -1) directionRef.current = { x: 1, y: 0 }; // RIGHT
      } else {
         // Also allow touching the grid relative to head
         const head = snakeRef.current[0];
         if (x > head.x && Math.abs(x - head.x) > Math.abs(y - head.y) && dir.x !== -1) directionRef.current = { x: 1, y: 0 };
         if (x < head.x && Math.abs(x - head.x) > Math.abs(y - head.y) && dir.x !== 1) directionRef.current = { x: -1, y: 0 };
         if (y > head.y && Math.abs(y - head.y) >= Math.abs(x - head.x) && dir.y !== -1) directionRef.current = { x: 0, y: 1 };
         if (y < head.y && Math.abs(y - head.y) >= Math.abs(x - head.x) && dir.y !== 1) directionRef.current = { x: 0, y: -1 };
      }
    };

    window.addEventListener('virtual-midi-down', handleMidiDown);
    return () => window.removeEventListener('virtual-midi-down', handleMidiDown);
  }, [isPlaying]);

  useEffect(() => {
    if (!isPlaying) {
      // Draw start screen
      for (let x = 0; x <= 8; x++) {
         for (let y = -1; y < 8; y++) {
            if (x === 8 && y === 0) updateGrid(x, y, { red: 0, green: 3 }); // Play button
            else updateGrid(x, y, { red: 0, green: 0 });
         }
      }
      return;
    }

    let lastTime = 0;
    
    const loop = (time: number) => {
       if (time - lastTime > 250) { // Speed
           lastTime = time;
           
           if (!isGameOverRef.current) {
               const snake = snakeRef.current;
               const head = { ...snake[0] };
               const dir = directionRef.current;
               
               head.x += dir.x;
               head.y += dir.y;
               
               // Collision with walls
               if (head.x < 0 || head.x > 7 || head.y < 0 || head.y > 7) {
                   isGameOverRef.current = true;
               } else {
                   // Collision with self
                   for (let i = 0; i < snake.length; i++) {
                       if (snake[i].x === head.x && snake[i].y === head.y) {
                           isGameOverRef.current = true;
                       }
                   }
               }
               
               if (!isGameOverRef.current) {
                   snake.unshift(head);
                   
                   // Food check
                   if (head.x === foodRef.current.x && head.y === foodRef.current.y) {
                       setScore(s => s + 1);
                       // New food
                       let newFood = { x: Math.floor(Math.random() * 8), y: Math.floor(Math.random() * 8) };
                       foodRef.current = newFood;
                   } else {
                       snake.pop();
                   }
               }
           }
           
           // Render
           for (let x = 0; x <= 8; x++) {
              for (let y = -1; y < 8; y++) {
                 // Top row controls
                 if (y === -1) {
                    if (x === 3) updateGrid(x, y, { red: 3, green: 3 }); // UP
                    else if (x === 4) updateGrid(x, y, { red: 3, green: 3 }); // DOWN
                    else if (x === 2) updateGrid(x, y, { red: 3, green: 3 }); // LEFT
                    else if (x === 5) updateGrid(x, y, { red: 3, green: 3 }); // RIGHT
                    else updateGrid(x, y, { red: 0, green: 0 });
                    continue;
                 }
                 
                 if (x === 8) {
                    updateGrid(x, y, { red: 0, green: 0 });
                    continue;
                 }
                 
                 let isSnake = false;
                 let isHead = false;
                 const snake = snakeRef.current;
                 for (let i = 0; i < snake.length; i++) {
                    if (snake[i].x === x && snake[i].y === y) {
                       isSnake = true;
                       if (i === 0) isHead = true;
                       break;
                    }
                 }
                 
                 if (isGameOverRef.current && isSnake) {
                    updateGrid(x, y, { red: 3, green: 0 }); // Red on death
                 } else if (isSnake) {
                    updateGrid(x, y, { red: isHead ? 3 : 0, green: 3 }); // Amber head, green body
                 } else if (foodRef.current.x === x && foodRef.current.y === y) {
                    updateGrid(x, y, { red: 3, green: 0 }); // Red food
                 } else {
                    updateGrid(x, y, { red: 0, green: 0 });
                 }
              }
           }
       }
       
       if (isGameOverRef.current) {
          // Game over flash maybe, or just stop
       } else {
          gameLoopRef.current = requestAnimationFrame(loop);
       }
    };
    
    gameLoopRef.current = requestAnimationFrame(loop);
    
    return () => {
       if (gameLoopRef.current) cancelAnimationFrame(gameLoopRef.current);
    };
  }, [isPlaying, updateGrid]);

  return (
    <div className="flex flex-col h-full items-center justify-center">
       <div className="text-center mb-8">
         <h2 className="text-4xl font-bold tracking-tight text-emerald-400 mb-2">Snake Game</h2>
         <p className="text-zinc-500 text-lg">Use the top row arrows or tap the grid to change direction.</p>
       </div>
       
       <div className="text-2xl font-mono bg-zinc-900 px-6 py-3 rounded-xl border border-zinc-800 text-zinc-300 shadow-inner">
          SCORE: <span className="text-emerald-400 font-bold">{score}</span>
       </div>
       
       {!isPlaying || isGameOverRef.current ? (
         <button 
           onClick={startGame}
           className="mt-8 px-8 py-3 bg-emerald-500 text-black font-bold rounded-full hover:bg-emerald-400 transition-colors"
         >
           {isGameOverRef.current ? "RESTART GAME" : "START GAME"}
         </button>
       ) : null}
    </div>
  );
}
