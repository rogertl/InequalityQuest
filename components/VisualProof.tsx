
import React, { useState } from 'react';

export const VisualProof: React.FC = () => {
  const [a, setA] = useState<number>(6);
  const [b, setB] = useState<number>(2);

  // SVG Calculations
  const totalWidth = a + b;
  const radius = totalWidth / 2;
  const centerX = radius;
  const splitX = a; 
  const geoMeanHeight = Math.sqrt(a * b);

  // Scales for drawing
  const scale = 30; 
  const svgHeight = (Math.max(radius, geoMeanHeight) + 2) * scale;
  const svgWidth = (totalWidth + 2) * scale;
  const offsetX = scale; 
  const offsetY = svgHeight - scale; 

  // Overlap Prevention Logic
  // If splitX is very close to centerX, move the radius text up and the geoMean text down/sideways
  const isClose = Math.abs(splitX - centerX) < 2;
  
  // Radius Label Position
  const radiusLabelX = offsetX + centerX * scale;
  const radiusLabelY = offsetY - radius * scale - 20;

  // GeoMean Label Position
  // If close, push it to the side based on which segment is larger
  let geoLabelX = offsetX + splitX * scale;
  let geoLabelY = offsetY - geoMeanHeight * scale / 2;
  
  if (isClose) {
     geoLabelX += 20; // move right to avoid overlap with center line
  }

  return (
    <div className="flex flex-col items-center w-full">
      
      {/* SVG Container */}
      <div className="w-full glass-panel rounded-xl p-1 overflow-hidden mb-8 relative bg-black/40">
        <div className="absolute top-4 left-4 z-10">
            <h3 className="text-game-primary font-bold text-sm uppercase tracking-wider">几何证明演示 (Geometric Proof)</h3>
        </div>
        <div className="overflow-x-auto flex justify-center p-4">
            <svg width={Math.max(svgWidth, 300)} height={svgHeight + 40} className="overflow-visible">
                <defs>
                    <filter id="text-bg" x="-0.1" y="-0.1" width="1.2" height="1.2">
                        <feFlood floodColor="#050510" floodOpacity="0.8" />
                        <feComposite operator="in" in2="SourceGraphic" />
                    </filter>
                </defs>

                {/* Baseline */}
                <line 
                    x1={offsetX} 
                    y1={offsetY} 
                    x2={offsetX + totalWidth * scale} 
                    y2={offsetY} 
                    stroke="#475569" 
                    strokeWidth="2" 
                />

                {/* Semi-circle */}
                <path 
                    d={`M ${offsetX} ${offsetY} A ${radius * scale} ${radius * scale} 0 0 1 ${offsetX + totalWidth * scale} ${offsetY}`}
                    fill="none"
                    stroke="#00f0ff"
                    strokeWidth="3"
                    className="drop-shadow-[0_0_10px_rgba(0,240,255,0.5)]"
                />

                {/* Radius Line (Center to top) */}
                <line 
                    x1={offsetX + centerX * scale} 
                    y1={offsetY} 
                    x2={offsetX + centerX * scale} 
                    y2={offsetY - radius * scale} 
                    stroke="#0aff60" 
                    strokeWidth="2" 
                    strokeDasharray="6 4"
                />
                {/* Radius Text */}
                <g transform={`translate(${radiusLabelX}, ${radiusLabelY})`}>
                    <rect x="-60" y="-12" width="120" height="24" fill="#050510" rx="4" opacity="0.8" />
                    <text textAnchor="middle" fill="#0aff60" fontSize="14" fontWeight="bold" dy="5">
                       半径 (算术平均) = {radius.toFixed(2)}
                    </text>
                </g>

                {/* Geometric Mean Line (Split point to arc) */}
                <line 
                    x1={offsetX + splitX * scale} 
                    y1={offsetY} 
                    x2={offsetX + splitX * scale} 
                    y2={offsetY - geoMeanHeight * scale} 
                    stroke="#ff0055" 
                    strokeWidth="3" 
                />
                {/* GeoMean Text */}
                <g transform={`translate(${geoLabelX}, ${geoLabelY})`}>
                    <rect x={isClose ? 0 : -60} y="-12" width="120" height="24" fill="#050510" rx="4" opacity="0.8" />
                    <text textAnchor={isClose ? "start" : "middle"} x={isClose ? 10 : 0} fill="#ff0055" fontSize="14" fontWeight="bold" dy="5">
                       半弦 (几何平均) = {geoMeanHeight.toFixed(2)}
                    </text>
                </g>

                {/* Connection point labels */}
                <circle cx={offsetX + splitX * scale} cy={offsetY} r="4" fill="#fff" />
                
                {/* a and b labels */}
                <text x={offsetX + a * scale / 2} y={offsetY + 25} fill="#94a3b8" fontSize="14" textAnchor="middle">a = {a}</text>
                <text x={offsetX + a * scale + b * scale / 2} y={offsetY + 25} fill="#94a3b8" fontSize="14" textAnchor="middle">b = {b}</text>
            </svg>
        </div>
      </div>

      {/* Controls */}
      <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-8 mb-8">
        <div className="glass-panel p-6 rounded-xl">
            <div className="flex justify-between mb-2">
                <label className="text-slate-300 font-mono font-bold">数值 a</label>
                <span className="text-game-primary font-mono">{a}</span>
            </div>
            <input 
                type="range" 
                min="0.5" 
                max="12" 
                step="0.5" 
                value={a} 
                onChange={(e) => setA(Number(e.target.value))}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-game-primary"
            />
        </div>
        <div className="glass-panel p-6 rounded-xl">
            <div className="flex justify-between mb-2">
                <label className="text-slate-300 font-mono font-bold">数值 b</label>
                <span className="text-game-primary font-mono">{b}</span>
            </div>
            <input 
                type="range" 
                min="0.5" 
                max="12" 
                step="0.5" 
                value={b} 
                onChange={(e) => setB(Number(e.target.value))}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-game-primary"
            />
        </div>
      </div>
      
      {/* Live Equation Display */}
      <div className="w-full p-6 glass-panel rounded-xl border border-game-primary/30 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-game-secondary to-game-primary"></div>
          <p className="text-xl md:text-2xl font-mono tracking-wide">
            <span className="text-game-secondary">{radius.toFixed(4)}</span> 
            <span className="mx-4 text-slate-400">≥</span>
            <span className="text-game-accent">{geoMeanHeight.toFixed(4)}</span>
          </p>
          <p className="text-sm text-slate-400 mt-3 font-sans">
             {a === b 
                ? <span className="text-game-primary font-bold flex justify-center items-center gap-2">✨ 等号成立 (EQUALITY ACHIEVED) ✨</span> 
                : "当且仅当 a = b 时，等号成立"}
          </p>
      </div>
    </div>
  );
};
