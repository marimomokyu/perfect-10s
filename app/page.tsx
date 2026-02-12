'use client';

import { useState, useRef, useEffect } from 'react';

export default function Perfect10s() {
  const [time, setTime] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [cheatLevel, setCheatLevel] = useState(0);
  
  const startTimeRef = useRef<number>(0);
  const requestRef = useRef<number>(0);
  const cheatCountRef = useRef(0);

  // タイマー更新
  const update = () => {
    const now = Date.now();
    const currentSeconds = (now - startTimeRef.current) / 1000;
    setTime(currentSeconds);
    requestRef.current = requestAnimationFrame(update);
  };

  const startTimer = () => {
    setIsActive(true);
    setIsFinished(false);
    setTime(0);
    startTimeRef.current = Date.now();
    requestRef.current = requestAnimationFrame(update);
  };

  const stopTimer = () => {
    cancelAnimationFrame(requestRef.current);
    setIsActive(false);
    setIsFinished(true);

    let finalTime = (Date.now() - startTimeRef.current) / 1000;

    // --- 🤫 イカサマロジック ---
    const currentLevel = cheatCountRef.current;
    if (currentLevel === 1) {
      if (finalTime >= 9.50 && finalTime <= 10.50) {
        finalTime = 9.80 + (Math.random() * 0.40);
      }
    } else if (currentLevel === 2) {
      if (finalTime >= 9.00 && finalTime <= 11.00) {
        finalTime = 9.90 + (Math.random() * 0.20);
      }
    } else if (currentLevel >= 3) {
      finalTime = 10.000;
    }

    setTime(finalTime);
    cheatCountRef.current = 0; // リセット
    setCheatLevel(0);
  };

  // 隠しタップ検知（エリアを拡大・ブラウザ干渉防止）
  const handleSecretTap = (e: React.PointerEvent) => {
    e.preventDefault(); // ズーム等を防止
    if (isActive) return;
    
    cheatCountRef.current += 1;
    setCheatLevel(cheatCountRef.current);
    
    if (navigator.vibrate) navigator.vibrate(20);
  };

  return (
    <main className="min-h-[100dvh] bg-[#0a0a0a] text-white flex flex-col items-center justify-between p-8 select-none font-mono overflow-hidden touch-none">
      
      <header className="w-full max-w-md pt-8 text-center">
        <h1 className="text-sm font-bold tracking-[0.4em] text-zinc-500 uppercase">Precision Challenge</h1>
        <p className="text-[10px] text-zinc-700 mt-2 italic flex justify-center items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
          HIGH-PRECISION SENSOR ACTIVE
        </p>
      </header>

      <div className="flex-1 flex flex-col items-center justify-center w-full relative">
        {/* 演出：
            - 止まっている時は表示
            - 5秒未満は表示
            - 5秒を超えると強烈にボケる
        */}
        <div className={`text-7xl font-black tracking-tighter transition-all duration-700 ${
          isActive && time > 5 
            ? 'blur-3xl opacity-5 scale-150' 
            : 'blur-0 opacity-100 scale-100'
        }`}>
          {time.toFixed(2)}
        </div>
        
        {isActive && time > 5 && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-zinc-600 text-xs font-bold tracking-[0.5em] animate-pulse uppercase">
              Blind Mode
            </div>
          </div>
        )}
      </div>

      <div className="w-full max-w-xs space-y-6 pb-12 relative">
        <button
          onClick={isActive ? stopTimer : startTimer}
          className={`w-full py-6 rounded-full font-black text-xl transition-all active:scale-95 shadow-2xl z-20 relative ${
            isActive 
              ? 'bg-white text-black' 
              : 'bg-zinc-900 text-white border border-zinc-800'
          }`}
        >
          {isActive ? 'STOP' : 'START'}
        </button>

        {/* 🤫 隠しエリアを「右下1/4」くらいまで大幅に拡大し、押しやすくしました */}
        <div 
          onPointerDown={handleSecretTap}
          className="fixed right-0 bottom-0 w-[40vw] h-[30vh] z-10"
          style={{ touchAction: 'none' }}
        />

        <p className="text-center text-[9px] text-zinc-600 tracking-widest uppercase opacity-40">
          The display fades after 5 seconds.
        </p>
      </div>

      {/* デバッグ用：開発が終わったらこの行を消してください */}
      <div className="fixed top-2 right-2 text-[10px] text-zinc-800 font-bold">
        {cheatLevel > 0 && `MODE: ${cheatLevel}`}
      </div>
    </main>
  );
}