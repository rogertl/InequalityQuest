
import React, { useState, useEffect, useRef } from 'react';
import { GuidedProblem, GuidedStep } from '../types';
import { generateGuidedProblem } from '../services/geminiService';

interface GuidedPracticeProps {
    onBack: () => void;
}

type PracticeStatus = 'INTRO' | 'LOADING' | 'PLAYING' | 'SUMMARY';

export const GuidedPractice: React.FC<GuidedPracticeProps> = ({ onBack }) => {
    const [status, setStatus] = useState<PracticeStatus>('INTRO');
    const [problem, setProblem] = useState<GuidedProblem | null>(null);
    
    // Play State
    const [currentStepIndex, setCurrentStepIndex] = useState(0);
    const [selectedOption, setSelectedOption] = useState<number | null>(null);
    const [isStepConfirmed, setIsStepConfirmed] = useState(false);
    const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
    
    // Refs for auto-scrolling
    const scrollBottomRef = useRef<HTMLDivElement>(null);

    const handleStart = () => {
        setStatus('LOADING');
        loadNewProblem();
    };

    const loadNewProblem = async () => {
        setCurrentStepIndex(0);
        resetStepState();
        try {
            const data = await generateGuidedProblem();
            setProblem(data);
            setStatus('PLAYING');
        } catch (e) {
            console.error(e);
            // Simple error handling - could be improved
            setStatus('INTRO');
        }
    };

    const resetStepState = () => {
        setSelectedOption(null);
        setIsStepConfirmed(false);
        setFeedbackMessage(null);
    };

    // Scroll effect
    useEffect(() => {
        if (status === 'PLAYING' && scrollBottomRef.current) {
            scrollBottomRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [currentStepIndex, feedbackMessage, isStepConfirmed, status]);

    const handleOptionSelect = (idx: number) => {
        if (isStepConfirmed) return;
        setSelectedOption(idx);
        setFeedbackMessage(null);
    };

    const handleConfirm = () => {
        if (!problem || selectedOption === null) return;

        const currentStep = problem.steps[currentStepIndex];
        const isCorrect = selectedOption === currentStep.correctOptionIndex;

        if (isCorrect) {
            setIsStepConfirmed(true);
        } else {
            const feedback = currentStep.wrongFeedback?.[selectedOption] || "思考一下，这个选项好像不太对。";
            setFeedbackMessage(feedback);
        }
    };

    const handleNextStep = () => {
        if (!problem) return;
        if (currentStepIndex < problem.steps.length - 1) {
            setCurrentStepIndex(prev => prev + 1);
            resetStepState();
        } else {
            setStatus('SUMMARY');
        }
    };

    // --- RENDER: INTRO VIEW ---
    if (status === 'INTRO') {
        return (
            <div className="w-full max-w-4xl mx-auto px-4 py-12 animate-in zoom-in-95 duration-500">
                <button onClick={onBack} className="mb-8 text-slate-500 hover:text-white font-mono flex items-center gap-2 transition-colors">
                    &lt; ABORT / 返回
                </button>
                
                <div className="relative glass-panel border border-game-secondary/30 p-8 md:p-12 rounded-2xl overflow-hidden group">
                    {/* Decorative BG Elements */}
                    <div className="absolute top-0 right-0 w-64 h-64 bg-game-secondary/10 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2"></div>
                    <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-game-secondary to-transparent opacity-50"></div>

                    <div className="relative z-10 text-center">
                        <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-game-secondary/10 border border-game-secondary/50 mb-6 shadow-[0_0_30px_rgba(10,255,96,0.2)]">
                            <svg className="w-10 h-10 text-game-secondary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.384-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
                        </div>
                        
                        <h1 className="text-4xl md:text-5xl font-black text-white tracking-widest uppercase mb-4">
                            专项训练模式
                            <span className="block text-sm text-game-secondary font-mono mt-2 tracking-[0.5em]">GUIDED PRACTICE PROTOCOL</span>
                        </h1>
                        
                        <p className="text-slate-400 max-w-2xl mx-auto text-lg leading-relaxed mb-12">
                            本模式将启动 AI 战术辅助系统，将复杂的数学问题拆解为 <span className="text-white font-bold">3-4 个逻辑步骤</span>。
                            <br/><br/>
                            系统将实时监控你的解题思路，定位逻辑断点，并进行针对性修复。
                        </p>

                        <button 
                            onClick={handleStart}
                            className="group relative inline-flex items-center justify-center px-8 py-4 font-bold text-white transition-all duration-200 bg-game-secondary font-mono tracking-widest uppercase clip-path-polygon hover:bg-emerald-400 hover:shadow-[0_0_30px_rgba(10,255,96,0.6)] hover:scale-105"
                            style={{ clipPath: 'polygon(10% 0, 100% 0, 100% 70%, 90% 100%, 0 100%, 0 30%)' }}
                        >
                            <span className="mr-2">启动训练程序</span>
                            <svg className="w-5 h-5 transform group-hover:translate-x-1 transition-transform" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 5l7 7-7 7M5 5l7 7-7 7" /></svg>
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // --- RENDER: LOADING VIEW ---
    if (status === 'LOADING') {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-slate-400 animate-in fade-in duration-500">
                <div className="w-24 h-24 relative">
                    <div className="absolute inset-0 border-4 border-game-secondary/20 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-game-secondary border-t-transparent rounded-full animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-xs font-mono text-game-secondary animate-pulse">LOADING</span>
                    </div>
                </div>
                <p className="mt-8 font-mono text-game-secondary tracking-widest uppercase">正在分析题目结构...</p>
                <p className="text-xs text-slate-600 mt-2">Connecting to Neural Network</p>
            </div>
        );
    }

    // --- RENDER: SUMMARY VIEW ---
    if (status === 'SUMMARY' && problem) {
        return (
            <div className="max-w-4xl mx-auto animate-in fade-in slide-in-from-bottom-8 duration-500 py-10 px-4">
                <div className="glass-panel border border-game-secondary/30 rounded-2xl p-8 shadow-2xl relative overflow-hidden">
                    <div className="absolute top-0 left-0 w-full h-1 bg-game-secondary"></div>
                    
                    <div className="text-center mb-10">
                        <h2 className="text-4xl font-black text-white mb-2 uppercase italic tracking-widest">
                            <span className="text-game-secondary">MISSION</span> COMPLETE
                        </h2>
                        <p className="text-slate-400 font-mono">训练目标已达成 // 数据已归档</p>
                    </div>

                    {/* 1. Knowledge Review */}
                    <div className="bg-slate-900/60 rounded-xl p-6 mb-8 border-l-4 border-game-secondary">
                        <h3 className="text-game-secondary font-bold mb-3 text-sm uppercase tracking-widest flex items-center gap-2">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/></svg>
                            核心知识点 (Key Takeaways)
                        </h3>
                        <p className="text-white leading-relaxed text-lg">{problem.summary}</p>
                    </div>

                    {/* 2. Step-by-Step Replay (The Requested Feature) */}
                    <div className="space-y-4 mb-10">
                        <h3 className="text-slate-400 font-bold text-xs uppercase tracking-widest mb-4 border-b border-slate-700 pb-2">
                            战术回放 (Tactical Replay)
                        </h3>
                        {problem.steps.map((step, idx) => (
                            <div key={idx} className="bg-slate-800/40 rounded-lg p-4 border border-slate-700/50 hover:bg-slate-800 transition-colors">
                                <div className="flex items-start gap-4">
                                    <div className="flex flex-col items-center gap-1 mt-1">
                                        <div className="w-6 h-6 rounded-full bg-game-secondary/20 text-game-secondary flex items-center justify-center text-xs font-bold border border-game-secondary/50">
                                            {idx + 1}
                                        </div>
                                        {idx !== problem.steps.length - 1 && <div className="w-px h-full bg-slate-700 my-1"></div>}
                                    </div>
                                    <div className="flex-1">
                                        <p className="text-slate-300 text-sm mb-2 font-medium">{step.instruction}</p>
                                        <div className="bg-game-dark/50 p-3 rounded border border-slate-700 flex flex-col md:flex-row md:items-center gap-2 md:gap-4">
                                            <span className="text-xs text-slate-500 uppercase font-bold">正确解答:</span>
                                            <span className="text-game-secondary font-mono font-bold">{step.options[step.correctOptionIndex]}</span>
                                        </div>
                                        <p className="text-slate-500 text-xs mt-2 leading-relaxed border-l-2 border-slate-600 pl-2">
                                            {step.explanation}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Actions */}
                    <div className="flex flex-col md:flex-row gap-4">
                        <button 
                            onClick={() => onBack()}
                            className="flex-1 py-4 rounded-xl border border-slate-600 text-slate-300 hover:bg-slate-800 hover:text-white transition-colors font-bold uppercase tracking-widest text-sm"
                        >
                            返回基地 (Home)
                        </button>
                        <button 
                            onClick={handleStart}
                            className="flex-1 py-4 rounded-xl bg-game-secondary text-game-dark hover:bg-emerald-400 transition-colors font-bold shadow-[0_0_20px_rgba(10,255,96,0.3)] uppercase tracking-widest text-sm"
                        >
                            再次训练 (Re-Simulate)
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    // --- RENDER: PLAYING VIEW ---
    if (!problem) return null; // Should not happen if logic is correct

    const currentStep = problem.steps[currentStepIndex];

    return (
        <div className="max-w-5xl mx-auto px-4 pb-24 pt-6 animate-in fade-in duration-500">
            
            {/* Top Bar */}
            <div className="mb-6 flex items-center justify-between sticky top-4 z-40 bg-game-dark/90 backdrop-blur-lg py-3 px-4 rounded-xl border border-white/5 shadow-lg">
                <button onClick={onBack} className="text-slate-400 hover:text-white text-xs font-bold flex items-center gap-2 transition-colors uppercase tracking-widest">
                    <span className="text-lg">&lsaquo;</span> 退出
                </button>
                <div className="flex items-center gap-4">
                    <div className="h-2 w-32 bg-slate-800 rounded-full overflow-hidden">
                        <div 
                            className="h-full bg-game-secondary transition-all duration-500" 
                            style={{width: `${((currentStepIndex) / problem.steps.length) * 100}%`}}
                        ></div>
                    </div>
                    <div className="text-game-secondary text-xs font-mono font-bold">
                        STEP {currentStepIndex + 1}/{problem.steps.length}
                    </div>
                </div>
            </div>

            {/* Problem Context Card */}
            <div className="mb-8 bg-slate-800/30 border border-slate-700 rounded-2xl p-6 md:p-8 relative overflow-hidden">
                 <div className="absolute top-0 right-0 p-4 opacity-10 text-8xl font-black text-slate-500 select-none -translate-y-8 translate-x-8">?</div>
                 <h1 className="relative z-10 text-2xl md:text-3xl font-bold text-white mb-4">
                     {problem.title}
                 </h1>
                 <div className="relative z-10 text-lg text-slate-300 font-serif leading-relaxed whitespace-pre-wrap">
                     {problem.problemText}
                 </div>
            </div>

            {/* Timeline / History */}
            {currentStepIndex > 0 && (
                <div className="relative pl-4 md:pl-8 mb-8 space-y-0 opacity-60 hover:opacity-100 transition-opacity duration-300">
                    <div className="absolute left-[27px] md:left-[43px] top-0 bottom-0 w-0.5 bg-slate-700"></div>
                    
                    {problem.steps.slice(0, currentStepIndex).map((step, i) => (
                        <div key={step.id} className="relative pb-8 group">
                            <div className="absolute left-[19px] md:left-[35px] top-0 w-4 h-4 rounded-full bg-game-dark border-2 border-game-secondary z-10"></div>
                            <div className="ml-12 md:ml-16">
                                <div className="text-xs font-bold text-game-secondary uppercase tracking-wider mb-1">Step {i + 1} 完成</div>
                                <div className="text-slate-400 text-sm line-clamp-1">{step.instruction}</div>
                                <div className="mt-2 inline-block px-3 py-1 rounded bg-game-secondary/10 border border-game-secondary/30 text-game-secondary font-mono text-xs">
                                    {step.options[step.correctOptionIndex]}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Active Step Card */}
            <div className="relative pl-4 md:pl-8 animate-in slide-in-from-bottom-4">
                 {/* Pulse Indicator */}
                 <div className="absolute left-[15px] md:left-[31px] top-0 w-8 h-8 rounded-full bg-game-primary/20 border border-game-primary shadow-[0_0_15px_rgba(0,240,255,0.5)] z-10 flex items-center justify-center">
                    <div className="w-2 h-2 bg-game-primary rounded-full animate-pulse-fast"></div>
                 </div>

                 <div className="ml-12 md:ml-16 bg-game-card border border-game-primary/30 rounded-2xl shadow-[0_0_30px_rgba(0,0,0,0.5)] overflow-hidden relative">
                    {/* Holographic Top Border */}
                    <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-game-secondary via-game-primary to-game-accent"></div>
                    
                    <div className="p-6 md:p-8">
                        <h3 className="text-game-primary font-bold uppercase tracking-widest text-xs mb-4 flex items-center gap-2">
                            当前指令 // CURRENT INSTRUCTION
                        </h3>
                        <p className="text-xl md:text-2xl text-white mb-8 font-medium leading-relaxed">
                            {currentStep.instruction}
                        </p>

                        <div className="grid grid-cols-1 gap-3">
                            {currentStep.options.map((opt, idx) => {
                                let stateClass = "border-slate-700 bg-slate-800/50 text-slate-400 hover:bg-slate-700 hover:border-slate-500 hover:text-slate-200 hover:pl-6";
                                
                                if (selectedOption === idx) {
                                    stateClass = "border-game-primary bg-game-primary/10 text-white ring-1 ring-game-primary shadow-lg scale-[1.01]";
                                    if (isStepConfirmed) {
                                        stateClass = "border-game-secondary bg-game-secondary/20 text-game-secondary shadow-[0_0_15px_rgba(10,255,96,0.2)]";
                                    } else if (feedbackMessage) {
                                        stateClass = "border-game-accent bg-game-accent/20 text-game-accent";
                                    }
                                } 
                                if (isStepConfirmed && selectedOption !== idx) {
                                    stateClass = "opacity-30 border-transparent bg-transparent grayscale pointer-events-none";
                                }

                                return (
                                    <button
                                        key={idx}
                                        onClick={() => handleOptionSelect(idx)}
                                        disabled={isStepConfirmed}
                                        className={`w-full text-left p-5 rounded-xl border transition-all duration-200 flex items-center gap-4 group font-mono text-lg ${stateClass}`}
                                    >
                                        <div className={`w-8 h-8 rounded-md border flex items-center justify-center text-xs font-bold transition-colors shrink-0
                                            ${selectedOption === idx 
                                                ? (feedbackMessage ? 'border-game-accent bg-game-accent text-white' : isStepConfirmed ? 'border-game-secondary bg-game-secondary text-game-dark' : 'border-game-primary bg-game-primary text-game-dark') 
                                                : 'border-slate-600 text-slate-500'}
                                        `}>
                                            {String.fromCharCode(65 + idx)}
                                        </div>
                                        <span>{opt}</span>
                                    </button>
                                )
                            })}
                        </div>
                    </div>

                    {/* Feedback / Actions Area */}
                    <div className="bg-slate-900/50 border-t border-slate-700/50 p-6 min-h-[100px] backdrop-blur-md">
                        {feedbackMessage && (
                            <div className="animate-in slide-in-from-top-2 mb-4 p-4 bg-game-accent/10 border border-game-accent/30 rounded-xl flex items-start gap-3">
                                <div className="text-game-accent text-xl">⚠</div>
                                <div>
                                    <p className="text-game-accent text-sm font-bold mb-1 uppercase tracking-wider">Error Logic Detected</p>
                                    <p className="text-rose-200 text-sm leading-relaxed">{feedbackMessage}</p>
                                </div>
                            </div>
                        )}

                        {isStepConfirmed && (
                            <div className="animate-in slide-in-from-bottom-2">
                                <div className="p-5 bg-game-secondary/10 border border-game-secondary/30 rounded-xl mb-6 flex items-start gap-4">
                                    <div className="text-game-secondary text-xl">✔</div>
                                    <div>
                                        <p className="text-game-secondary font-bold text-sm mb-1 uppercase tracking-wider">Logic Verified</p>
                                        <p className="text-slate-200 text-sm leading-relaxed">{currentStep.explanation}</p>
                                    </div>
                                </div>
                                <button 
                                    onClick={handleNextStep}
                                    className="w-full py-4 rounded-xl bg-game-secondary text-game-dark hover:bg-emerald-400 font-bold shadow-[0_0_20px_rgba(10,255,96,0.3)] transition-all transform hover:scale-[1.02] active:scale-[0.98] flex items-center justify-center gap-2 uppercase tracking-widest text-sm"
                                >
                                    {currentStepIndex < problem.steps.length - 1 ? '执行下一步 (Next Step)' : '完成训练 (Complete)'}
                                </button>
                            </div>
                        )}

                        {!isStepConfirmed && !feedbackMessage && selectedOption !== null && (
                            <button 
                                onClick={handleConfirm}
                                className="w-full py-4 rounded-xl bg-white text-game-dark hover:bg-slate-200 font-bold transition-all transform hover:scale-[1.02] active:scale-[0.98] shadow-lg uppercase tracking-widest text-sm"
                            >
                                确认方案 (Confirm)
                            </button>
                        )}
                        
                        {!isStepConfirmed && selectedOption === null && (
                            <div className="text-center text-slate-600 text-xs font-mono uppercase tracking-widest py-3">
                                Awaiting User Input...
                            </div>
                        )}
                    </div>
                 </div>
            </div>
            
            {/* Invisible anchor for scrolling */}
            <div ref={scrollBottomRef} className="h-10"></div>
        </div>
    );
};
