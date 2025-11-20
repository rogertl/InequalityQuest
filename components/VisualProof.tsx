
import React, { useState } from 'react';

export const VisualProof: React.FC = () => {
  const [a, setA] = useState<number>(8);
  const [b, setB] = useState<number>(2);

  // SVG Calculations
  const totalWidth = a + b;
  const radius = totalWidth / 2;
  const scale = 40; // Zoom level
  const padding = 60;
  const svgHeight = (radius + 2) * scale + padding;
  const svgWidth = (totalWidth + 2) * scale + padding * 2;
  
  const startX = padding;
  const baselineY = svgHeight - padding;
  
  const splitX = startX + a * scale; // Point P
  const centerX = startX + radius * scale; // Point O
  
  const geoMeanHeight = Math.sqrt(a * b);
  const arcY = baselineY - geoMeanHeight * scale; // Point Q for GM
  
  // Point coordinates for Triangle
  const pointO = { x: centerX, y: baselineY }; // Center
  const pointP = { x: splitX, y: baselineY }; // Split point
  const pointQ = { x: splitX, y: arcY }; // Point on arc (GM top)
  const pointR = { x: centerX, y: baselineY - radius * scale }; // Radius top (for visual comparison if needed)

  // Calculate distance between Center (O) and Split (P)
  const distanceOP = Math.abs(a - b) / 2;

  return (
    <div className="flex flex-col items-center w-full">
      
      {/* Controls */}
      <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
        <div className="glass-panel p-4 rounded-xl border-l-4 border-game-primary">
            <div className="flex justify-between mb-2">
                <label className="text-slate-300 font-mono font-bold">线段 a (长)</label>
                <span className="text-game-primary font-mono text-xl">{a}</span>
            </div>
            <input 
                type="range" 
                min="1" 
                max="12" 
                step="0.5" 
                value={a} 
                onChange={(e) => setA(Number(e.target.value))}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-game-primary"
            />
        </div>
        <div className="glass-panel p-4 rounded-xl border-l-4 border-purple-500">
            <div className="flex justify-between mb-2">
                <label className="text-slate-300 font-mono font-bold">线段 b (短)</label>
                <span className="text-purple-400 font-mono text-xl">{b}</span>
            </div>
            <input 
                type="range" 
                min="1" 
                max="12" 
                step="0.5" 
                value={b} 
                onChange={(e) => setB(Number(e.target.value))}
                className="w-full h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-purple-500"
            />
        </div>
      </div>

      {/* SVG Visualization */}
      <div className="w-full glass-panel rounded-xl p-2 overflow-hidden mb-6 relative bg-black/40 flex justify-center">
        <div className="absolute top-4 left-4 z-10 bg-black/60 px-3 py-1 rounded border border-white/10 backdrop-blur">
            <h3 className="text-white font-bold text-xs uppercase tracking-wider flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-yellow-400 animate-pulse"></span>
                实时几何演示
            </h3>
        </div>
        
        <div className="overflow-x-auto w-full flex justify-center">
            <svg width={Math.max(svgWidth, 600)} height={svgHeight} className="overflow-visible">
                <defs>
                    <marker id="arrow" markerWidth="10" markerHeight="10" refX="0" refY="3" orient="auto" markerUnits="strokeWidth">
                        <path d="M0,0 L0,6 L9,3 z" fill="#64748b" />
                    </marker>
                    <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="1"/>
                    </pattern>
                </defs>
                
                {/* Grid Background */}
                <rect width="100%" height="100%" fill="url(#grid)" />

                {/* The Semi-Circle */}
                <path 
                    d={`M ${startX} ${baselineY} A ${radius * scale} ${radius * scale} 0 0 1 ${startX + totalWidth * scale} ${baselineY}`}
                    fill="none"
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth="2"
                    strokeDasharray="4 4"
                />

                {/* The Critical Right Triangle (Triangle OPQ) */}
                {/* Only highlight if a != b to avoid confusion when it collapses */}
                {a !== b && (
                    <path 
                        d={`M ${pointO.x} ${pointO.y} L ${pointQ.x} ${pointQ.y} L ${pointP.x} ${pointP.y} Z`}
                        fill="rgba(250, 204, 21, 0.1)" // Yellow tint
                        stroke="rgba(250, 204, 21, 0.5)"
                        strokeWidth="1"
                    />
                )}

                {/* Baseline Segments (a and b) */}
                {/* Segment a */}
                <line 
                    x1={startX} y1={baselineY} 
                    x2={splitX} y2={baselineY} 
                    stroke="#00f0ff" strokeWidth="4" 
                />
                {/* Segment b */}
                <line 
                    x1={splitX} y1={baselineY} 
                    x2={startX + totalWidth * scale} y2={baselineY} 
                    stroke="#a855f7" strokeWidth="4" 
                />

                {/* AM Line (Radius to Q) - Hypotenuse */}
                <line 
                    x1={pointO.x} y1={pointO.y} 
                    x2={pointQ.x} y2={pointQ.y} 
                    stroke="#10b981" strokeWidth="3" 
                />

                {/* GM Line (Height PQ) - Leg */}
                <line 
                    x1={pointQ.x} y1={pointQ.y} 
                    x2={pointP.x} y2={pointP.y} 
                    stroke="#f43f5e" strokeWidth="3" 
                />

                {/* Points */}
                <circle cx={pointO.x} cy={pointO.y} r="4" fill="#94a3b8" /> {/* O */}
                <circle cx={pointP.x} cy={pointP.y} r="4" fill="#fff" /> {/* P */}
                <circle cx={pointQ.x} cy={pointQ.y} r="4" fill="#f43f5e" /> {/* Q */}

                {/* Labels */}
                <text x={startX + (a * scale) / 2} y={baselineY + 25} fill="#00f0ff" fontSize="12" fontWeight="bold" textAnchor="middle">a = {a}</text>
                <text x={splitX + (b * scale) / 2} y={baselineY + 25} fill="#a855f7" fontSize="12" fontWeight="bold" textAnchor="middle">b = {b}</text>
                
                <text x={pointO.x} y={baselineY + 25} fill="#94a3b8" fontSize="12" textAnchor="middle">圆心 O</text>
                
                {/* Dynamic AM Label */}
                <text x={(pointO.x + pointQ.x)/2 - 10} y={(pointO.y + pointQ.y)/2 - 10} fill="#10b981" fontSize="12" fontWeight="bold">
                    R = AM
                </text>

                {/* Dynamic GM Label */}
                <text x={pointQ.x + 10} y={(pointQ.y + pointP.y)/2} fill="#f43f5e" fontSize="12" fontWeight="bold">
                    h = GM
                </text>

                {/* Right Angle Symbol at P */}
                <path d={`M ${pointP.x} ${pointP.y - 15} L ${pointP.x + (a>b ? -15 : 15)} ${pointP.y - 15} L ${pointP.x + (a>b ? -15 : 15)} ${pointP.y}`} fill="none" stroke="#64748b" strokeWidth="1" />

            </svg>
        </div>
      </div>

      {/* Visual Decoding / Legend */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-3 gap-4 animate-in slide-in-from-bottom-4">
          
          {/* 1. The Triangle Relationship */}
          <div className="glass-panel p-5 rounded-xl relative overflow-hidden group">
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-yellow-500/10 rounded-full blur-xl group-hover:bg-yellow-500/20 transition-all"></div>
              <h4 className="text-yellow-400 font-bold text-sm uppercase tracking-wider mb-3 flex items-center gap-2">
                 📐 核心逻辑 (The Triangle)
              </h4>
              <p className="text-slate-300 text-xs leading-relaxed mb-2">
                 请看图中黄色的 <span className="text-yellow-200 font-bold">直角三角形 OPQ</span>。
              </p>
              <ul className="space-y-2 text-xs font-mono text-slate-400">
                  <li className="flex items-center justify-between border-b border-white/5 pb-1">
                      <span>斜边 (绿线)</span>
                      <span className="text-emerald-400">半径 = (a+b)/2</span>
                  </li>
                  <li className="flex items-center justify-between border-b border-white/5 pb-1">
                      <span>直角边 (红线)</span>
                      <span className="text-rose-400">高度 = √ab</span>
                  </li>
              </ul>
              <div className="mt-3 text-center bg-yellow-500/10 border border-yellow-500/20 rounded p-2 text-yellow-200 text-xs font-bold">
                 "斜边永远大于直角边" <br/> 
                 ∴ <span className="text-emerald-400">AM</span> ≥ <span className="text-rose-400">GM</span>
              </div>
          </div>

          {/* 2. Arithmetic Mean */}
          <div className="glass-panel p-5 rounded-xl relative overflow-hidden group">
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-emerald-500/10 rounded-full blur-xl group-hover:bg-emerald-500/20 transition-all"></div>
              <h4 className="text-emerald-400 font-bold text-sm uppercase tracking-wider mb-3">
                 🟢 算术平均 (AM)
              </h4>
              <div className="text-2xl font-mono text-white mb-1">{radius.toFixed(2)}</div>
              <p className="text-xs text-slate-400 mb-3">即半圆的半径。</p>
              <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500" style={{width: '100%'}}></div>
              </div>
              <p className="mt-2 text-[10px] text-slate-500">
                  总是连接圆心到圆上任意一点。
              </p>
          </div>

          {/* 3. Geometric Mean */}
          <div className="glass-panel p-5 rounded-xl relative overflow-hidden group">
              <div className="absolute -right-4 -top-4 w-24 h-24 bg-rose-500/10 rounded-full blur-xl group-hover:bg-rose-500/20 transition-all"></div>
              <h4 className="text-rose-400 font-bold text-sm uppercase tracking-wider mb-3">
                 🔴 几何平均 (GM)
              </h4>
              <div className="text-2xl font-mono text-white mb-1">{geoMeanHeight.toFixed(2)}</div>
              <p className="text-xs text-slate-400 mb-3">即从分界点 P 竖直向上的长度。</p>
              <div className="w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
                  <div className="h-full bg-rose-500" style={{width: `${(geoMeanHeight / radius) * 100}%`}}></div>
              </div>
              <p className="mt-2 text-[10px] text-slate-500">
                  当 a ≠ b 时，它只是三角形的一条直角边，必然短于半径。
              </p>
          </div>
      </div>

      {/* Equality Condition Banner */}
      <div className={`mt-6 w-full p-4 rounded-xl border transition-all duration-500 flex items-center justify-center gap-4
          ${a === b 
            ? 'bg-game-primary/20 border-game-primary shadow-[0_0_20px_rgba(0,240,255,0.3)] scale-105' 
            : 'bg-slate-800/50 border-slate-700 grayscale opacity-80'}
      `}>
          <div className={`text-2xl transition-transform duration-500 ${a === b ? 'rotate-0' : '-rotate-12'}`}>
              {a === b ? '🌟' : '🔒'}
          </div>
          <div>
              <div className={`font-bold text-sm uppercase tracking-wider ${a === b ? 'text-game-primary' : 'text-slate-400'}`}>
                  {a === b ? '等号达成 (EQUALITY ACHIEVED)' : '不等关系 (INEQUALITY HOLDS)'}
              </div>
              <div className="text-xs text-slate-500 font-mono mt-1">
                  {a === b ? 'a = b，此时 P 点与圆心 O 重合，直角三角形消失，R = h。' : `a ≠ b，直角三角形存在，斜边 R > 直角边 h。`}
              </div>
          </div>
      </div>

    </div>
  );
};
