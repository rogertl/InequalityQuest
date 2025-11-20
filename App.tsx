
import React, { useState, useEffect, useCallback } from 'react';
import { VisualProof } from './components/VisualProof';
import { ProblemCard } from './components/ProblemCard';
import { GuidedPractice } from './components/GuidedPractice';
import { Difficulty, Question, UserState, ViewState, WEAKNESS_TYPES } from './types';
import { generateQuestion } from './services/geminiService';

// Icons
const ConceptIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1 4-10z"/></svg>;
const SwordIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="14.5 17.5 3 6 3 3 6 3 17.5 14.5"/><line x1="13" y1="19" x2="19" y2="13"/><line x1="16" y1="16" x2="20" y2="20"/><line x1="19" y1="21" x2="21" y2="19"/></svg>;
const PracticeIcon = () => <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z"/><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z"/></svg>;

const DIFFICULTY_LABELS = {
  [Difficulty.CONCEPT]: "基础概念",
  [Difficulty.PRACTICE]: "进阶练习",
  [Difficulty.ADVANCED]: "高阶应用",
  [Difficulty.CHALLENGE]: "巅峰挑战"
};

const App: React.FC = () => {
  const [view, setView] = useState<ViewState>('HOME');
  const [difficulty, setDifficulty] = useState<Difficulty>(Difficulty.PRACTICE);
  const [showDifficultyModal, setShowDifficultyModal] = useState(false);
  
  // Initial State
  const [userState, setUserState] = useState<UserState>({ 
      xp: 0, 
      level: 1, 
      streak: 0, 
      completedQuestions: 0,
      failures: 0,
      weaknessStats: {} 
  });
  
  // Game Logic State
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [loadingQuestion, setLoadingQuestion] = useState(false);
  const [showLevelUp, setShowLevelUp] = useState(false);

  // Load next question (For Challenge Mode)
  const loadQuestion = useCallback(async (diff: Difficulty) => {
    setLoadingQuestion(true);
    setCurrentQuestion(null); 
    const q = await generateQuestion(diff);
    setCurrentQuestion(q);
    setLoadingQuestion(false);
  }, []);

  // Handle Question Completion (Challenge Mode)
  const handleQuestionComplete = (isCorrect: boolean, weakness?: string) => {
    if (isCorrect) {
        const xpGain = 100 + (userState.streak * 10);
        const newXp = userState.xp + xpGain;
        const newStreak = userState.streak + 1;
        const newLevel = Math.floor(newXp / 1000) + 1;
        const hasLeveledUp = newLevel > userState.level;

        setUserState(prev => ({
            ...prev,
            xp: newXp,
            level: newLevel,
            streak: newStreak,
            completedQuestions: prev.completedQuestions + 1
        }));

        if (hasLeveledUp) {
            setShowLevelUp(true);
            setTimeout(() => {
               setShowLevelUp(false);
               loadQuestion(difficulty);
            }, 3000);
        } else {
            loadQuestion(difficulty);
        }

    } else {
        setUserState(prev => {
            const newWeaknessStats = { ...prev.weaknessStats };
            if (weakness) {
                newWeaknessStats[weakness] = (newWeaknessStats[weakness] || 0) + 1;
            }
            return {
                ...prev,
                streak: 0,
                failures: prev.failures + 1,
                weaknessStats: newWeaknessStats,
                completedQuestions: prev.completedQuestions + 1
            };
        });
        loadQuestion(difficulty);
    }
  };

  const handleEnterGameMode = () => {
      setShowDifficultyModal(true);
  };

  const confirmDifficultyAndStart = (selectedDiff: Difficulty) => {
      setDifficulty(selectedDiff);
      setShowDifficultyModal(false);
      setView('GAME_MODE');
  };

  useEffect(() => {
    if (view === 'GAME_MODE' && !currentQuestion && !showDifficultyModal && !loadingQuestion) {
        loadQuestion(difficulty);
    }
  }, [view, difficulty, loadQuestion, currentQuestion, showDifficultyModal, loadingQuestion]);

  const totalErrors = Object.values(userState.weaknessStats).reduce((a, b) => a + b, 0);

  // Views
  const renderHome = () => (
    <div className="flex flex-col min-h-[calc(100vh-4rem)] w-full max-w-6xl mx-auto px-4 py-8 animate-in fade-in duration-700">
      
      {/* Cyber Title */}
      <div className="text-center space-y-4 mb-16 mt-8 animate-float">
          <h1 className="text-5xl md:text-8xl font-black tracking-tighter italic uppercase relative inline-block">
            <span className="text-transparent bg-clip-text bg-gradient-to-b from-white to-slate-500 relative z-10">基本不等式</span>
            <span className="absolute -top-1 -left-1 text-game-primary opacity-30 blur-[1px] z-0">Inequality</span>
            <span className="absolute -bottom-1 -right-1 text-game-accent opacity-30 blur-[1px] z-0">Inequality</span>
          </h1>
          <h2 className="text-3xl md:text-5xl font-black text-game-primary tracking-widest uppercase mt-2 text-neon-blue">
             大冒险 2077
          </h2>
          <p className="text-slate-400 font-mono text-sm tracking-widest uppercase mt-4">
              系统就绪 // 启动学习协议
          </p>
      </div>
      
      {/* Dashboard Grid */}
      <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 mb-auto relative z-20">
        
        {/* Modes */}
        <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Visual Proof */}
            <button 
                onClick={() => setView('VISUAL_PROOF')}
                className="glass-panel group p-1 rounded-2xl transition-all hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(0,240,255,0.3)]"
            >
                <div className="bg-game-dark/50 rounded-xl p-6 h-full flex flex-col justify-between overflow-hidden relative">
                    <div className="absolute -right-10 -top-10 w-40 h-40 bg-game-primary/10 rounded-full blur-3xl"></div>
                    <div className="flex items-center gap-3 mb-4">
                         <div className="text-game-primary"><ConceptIcon /></div>
                         <h3 className="text-xl font-bold text-white uppercase tracking-wider">原理探索 (Visual)</h3>
                    </div>
                    <p className="text-slate-400 text-sm text-left">通过交互式全息几何图形，深入理解基本不等式的本质。</p>
                </div>
            </button>

            {/* Practice */}
            <button 
                onClick={() => setView('PRACTICE_MODE')}
                className="glass-panel group p-1 rounded-2xl transition-all hover:scale-[1.02] hover:shadow-[0_0_20px_rgba(10,255,96,0.3)]"
            >
                 <div className="bg-game-dark/50 rounded-xl p-6 h-full flex flex-col justify-between overflow-hidden relative">
                    <div className="absolute -right-10 -top-10 w-40 h-40 bg-game-secondary/10 rounded-full blur-3xl"></div>
                    <div className="flex items-center gap-3 mb-4">
                         <div className="text-game-secondary"><PracticeIcon /></div>
                         <h3 className="text-xl font-bold text-white uppercase tracking-wider">专项训练 (Practice)</h3>
                    </div>
                    <p className="text-slate-400 text-sm text-left">AI 引导的分步解题模拟，帮助你诊断逻辑漏洞并修补知识点。</p>
                </div>
            </button>

            {/* Challenge */}
            <button 
                onClick={handleEnterGameMode}
                className="md:col-span-2 glass-panel group p-1 rounded-2xl transition-all hover:scale-[1.02] hover:shadow-[0_0_30px_rgba(255,0,85,0.4)]"
            >
                 <div className="bg-gradient-to-r from-game-dark/80 to-game-accent/10 rounded-xl p-8 flex items-center justify-between relative overflow-hidden">
                    <div className="relative z-10 text-left">
                        <div className="flex items-center gap-3 mb-2">
                            <span className="text-game-accent animate-pulse"><SwordIcon /></span>
                            <h3 className="text-3xl font-black text-white italic uppercase">实战演练 (Battle)</h3>
                        </div>
                        <p className="text-slate-300 max-w-md">挑战动态生成的题目，赚取经验值，攀登排行榜。</p>
                    </div>
                    <div className="text-6xl font-black text-game-accent/20 absolute right-4 rotate-12">FIGHT</div>
                 </div>
            </button>
        </div>

        {/* Stats */}
        <div className="lg:col-span-4 flex flex-col gap-6">
            <div className="glass-panel p-6 rounded-2xl">
                <h4 className="text-game-primary font-mono text-xs mb-4 border-b border-white/10 pb-2">驾驶员状态 (PILOT STATS)</h4>
                <div className="flex justify-between items-end mb-4">
                    <div>
                        <div className="text-4xl font-black text-white">{userState.level}</div>
                        <div className="text-xs text-slate-500 uppercase">当前等级</div>
                    </div>
                    <div className="text-right">
                        <div className="text-2xl font-bold text-game-secondary">{userState.xp}</div>
                        <div className="text-xs text-slate-500 uppercase">总经验值</div>
                    </div>
                </div>
                <div className="w-full bg-slate-800 h-1 rounded-full overflow-hidden">
                    <div className="bg-game-primary h-full" style={{width: `${(userState.xp % 1000) / 10}%`}}></div>
                </div>
            </div>

            <div className="glass-panel p-6 rounded-2xl flex-1">
                 <h4 className="text-game-accent font-mono text-xs mb-4 border-b border-white/10 pb-2">系统诊断 (DIAGNOSTICS)</h4>
                 {totalErrors === 0 ? (
                     <div className="text-slate-600 text-xs font-mono h-32 flex items-center justify-center text-center">
                         暂无错误记录<br/>启动模拟以收集数据
                     </div>
                 ) : (
                     <div className="space-y-3">
                         {WEAKNESS_TYPES.map((type) => {
                            const count = userState.weaknessStats[type.id] || 0;
                            if (count === 0) return null;
                            const pct = (count / totalErrors) * 100;
                            return (
                                <div key={type.id}>
                                    <div className="flex justify-between text-[10px] text-slate-400 mb-1 font-mono">
                                        <span>{type.label.split(' ')[0]}</span>
                                        <span>{Math.round(pct)}%</span>
                                    </div>
                                    <div className="w-full h-1 bg-slate-800 rounded-full overflow-hidden">
                                        <div className={`h-full ${type.color}`} style={{width: `${pct}%`}}></div>
                                    </div>
                                </div>
                            )
                        })}
                     </div>
                 )}
            </div>
        </div>
      </div>

      <footer className="mt-16 text-center border-t border-white/5 pt-8">
          <p className="font-mono text-xs text-slate-600">© 2025 TIAN LEI // MIT LICENSE // v2.0.77</p>
      </footer>
    </div>
  );

  const renderGame = () => (
    <div className="w-full max-w-4xl mx-auto py-8 px-4 animate-in slide-in-from-right-8 duration-500">
        <div className="flex flex-row justify-between items-center mb-8">
            <button onClick={() => setView('HOME')} className="text-game-primary hover:text-white font-mono text-sm flex items-center gap-2 transition-colors">
                &lt; 放弃任务 / 返回
            </button>
            <div className="px-4 py-1 border border-game-primary/30 bg-game-primary/10 rounded text-game-primary font-mono text-xs">
                 难度: {DIFFICULTY_LABELS[difficulty]}
            </div>
        </div>

        {loadingQuestion && (
            <div className="w-full max-w-2xl mx-auto min-h-[400px] flex flex-col items-center justify-center glass-panel rounded-xl animate-pulse">
                 <div className="text-game-primary text-4xl font-black mb-4 tracking-widest">LOADING</div>
                 <div className="w-64 h-2 bg-slate-800 rounded-full overflow-hidden">
                     <div className="h-full bg-game-primary animate-float w-1/2"></div>
                 </div>
                 <p className="text-slate-500 mt-4 font-mono text-xs">正在建立与 AI 核心的连接...</p>
            </div>
        )}

        {!loadingQuestion && currentQuestion && (
            <ProblemCard 
                question={currentQuestion} 
                onComplete={handleQuestionComplete}
                loading={loadingQuestion}
            />
        )}
    </div>
  );

  const renderVisual = () => (
      <div className="w-full max-w-5xl mx-auto py-8 px-4 animate-in fade-in duration-500">
          <div className="flex justify-between items-center mb-8">
             <button onClick={() => setView('HOME')} className="text-game-primary hover:text-white font-mono text-sm flex items-center gap-2 transition-colors">
                &lt; 返回基地
             </button>
             <h2 className="text-2xl font-bold text-white tracking-widest uppercase">可视化分析</h2>
          </div>
          
          <VisualProof />
          
          {/* SEPARATE STRATEGY GUIDE SECTION */}
          <div className="mt-12">
              <div className="flex items-center gap-4 mb-6">
                  <div className="h-px flex-1 bg-slate-700"></div>
                  <h3 className="text-game-secondary font-mono text-lg uppercase tracking-[0.2em]">解题心法 (Strategy)</h3>
                  <div className="h-px flex-1 bg-slate-700"></div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Card 1 */}
                  <div className="glass-panel p-6 rounded-xl border-t-4 border-game-primary relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-30 transition-opacity text-game-primary text-6xl font-black">1</div>
                      <h4 className="text-white font-bold text-lg mb-2">一正</h4>
                      <p className="text-slate-400 text-sm leading-relaxed">
                         确认变量为正数 <span className="text-game-primary font-mono">a, b &gt; 0</span>。非负性是使用基本不等式的前提条件。
                      </p>
                  </div>
                  
                  {/* Card 2 */}
                  <div className="glass-panel p-6 rounded-xl border-t-4 border-game-secondary relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-30 transition-opacity text-game-secondary text-6xl font-black">2</div>
                      <h4 className="text-white font-bold text-lg mb-2">二定</h4>
                      <p className="text-slate-400 text-sm leading-relaxed">
                         积定和最小，和定积最大。如果求和的最小值，积必须为定值；反之亦然。
                      </p>
                  </div>
                  
                  {/* Card 3 */}
                  <div className="glass-panel p-6 rounded-xl border-t-4 border-game-accent relative overflow-hidden group">
                      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-30 transition-opacity text-game-accent text-6xl font-black">3</div>
                      <h4 className="text-white font-bold text-lg mb-2">三相等</h4>
                      <p className="text-slate-400 text-sm leading-relaxed">
                         等号成立条件：当且仅当 <span className="text-game-accent font-mono">a = b</span> 时取等号。必须验证该条件在定义域内是否可以取到。
                      </p>
                  </div>
              </div>
          </div>
      </div>
  );

  return (
    <div className="min-h-screen font-sans selection:bg-game-primary selection:text-black">
        
        {/* Difficulty Modal */}
        {showDifficultyModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-sm animate-in fade-in p-4">
                <div className="glass-panel border border-game-primary/30 rounded-2xl p-8 max-w-md w-full relative">
                    <button onClick={() => setShowDifficultyModal(false)} className="absolute top-4 right-4 text-slate-500 hover:text-white">✕</button>
                    <h2 className="text-2xl font-bold text-white mb-6 text-center uppercase tracking-widest">选择难度</h2>
                    <div className="space-y-3">
                        {Object.values(Difficulty).map((diff) => (
                            <button
                                key={diff}
                                onClick={() => confirmDifficultyAndStart(diff)}
                                className="w-full p-4 rounded-xl border border-slate-700 bg-slate-800/50 hover:bg-game-primary/20 hover:border-game-primary hover:text-game-primary flex justify-between items-center group transition-all font-mono"
                            >
                                <span>{DIFFICULTY_LABELS[diff]}</span>
                                <span className="opacity-0 group-hover:opacity-100 transition-opacity text-xs">选择 &gt;</span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        )}

        {/* Level Up Overlay */}
        {showLevelUp && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 backdrop-blur-lg">
                <div className="text-center">
                    <h2 className="text-6xl md:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-t from-yellow-500 to-white mb-4 animate-bounce">
                        LEVEL UP
                    </h2>
                    <p className="text-2xl text-game-primary font-mono tracking-widest">
                        权限提升：等级 {userState.level}
                    </p>
                </div>
            </div>
        )}

        {/* Top Nav */}
        <nav className="w-full h-16 border-b border-white/10 bg-game-dark/80 backdrop-blur-md sticky top-0 z-40 flex items-center justify-between px-6">
            <div className="flex items-center gap-2" onClick={() => setView('HOME')} style={{cursor: 'pointer'}}>
                <div className="w-2 h-2 bg-game-primary rounded-full animate-pulse"></div>
                <span className="font-bold tracking-widest text-slate-200 text-sm uppercase">不等式大冒险</span>
            </div>
            <div className="flex items-center gap-4 font-mono text-xs">
                <div className="text-game-secondary">XP: {userState.xp}</div>
                <div className="px-2 py-1 bg-white/10 rounded">LVL {userState.level}</div>
            </div>
        </nav>

        <main className="w-full relative z-10">
            {view === 'HOME' && renderHome()}
            {view === 'GAME_MODE' && renderGame()}
            {view === 'VISUAL_PROOF' && renderVisual()}
            {view === 'PRACTICE_MODE' && <GuidedPractice onBack={() => setView('HOME')} />}
        </main>
    </div>
  );
};

export default App;
