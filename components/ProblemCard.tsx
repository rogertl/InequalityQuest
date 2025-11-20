
import React, { useState } from 'react';
import { Question, WEAKNESS_TYPES } from '../types';

interface ProblemCardProps {
  question: Question;
  onComplete: (isCorrect: boolean, weakness?: string) => void;
  loading: boolean;
}

export const ProblemCard: React.FC<ProblemCardProps> = ({ question, onComplete, loading }) => {
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [hasSubmitted, setHasSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [selectedWeakness, setSelectedWeakness] = useState<string | null>(null);

  const handleSubmit = () => {
    if (selectedOption === null) return;
    setHasSubmitted(true);
    const isCorrect = selectedOption === question.correctOptionIndex;
    
    if (isCorrect) {
        // Wait a bit before moving on to show success state
        setTimeout(() => {
             onComplete(true);
        }, 2000);
    }
  };

  const handleNext = () => {
      // Must select a weakness if the answer was wrong
      if (selectedWeakness) {
          onComplete(false, selectedWeakness);
      }
  };

  // Reset state when question changes
  React.useEffect(() => {
    setSelectedOption(null);
    setHasSubmitted(false);
    setShowHint(false);
    setSelectedWeakness(null);
  }, [question.id]);

  if (loading) {
      return (
        <div className="w-full max-w-2xl mx-auto min-h-[400px] flex flex-col items-center justify-center bg-game-card rounded-xl border border-slate-700 p-8 animate-pulse shadow-xl">
             <div className="text-game-primary text-2xl font-bold mb-6 tracking-wider">题目生成中...</div>
             <div className="relative w-16 h-16">
                <div className="absolute inset-0 border-4 border-slate-700 rounded-full"></div>
                <div className="absolute inset-0 border-4 border-game-primary border-t-transparent rounded-full animate-spin"></div>
             </div>
             <p className="text-slate-400 mt-6 font-mono text-sm">AI 老师正在为您定制题目...</p>
        </div>
      );
  }

  const isCorrect = selectedOption === question.correctOptionIndex;

  return (
    <div className="w-full max-w-2xl mx-auto bg-game-card rounded-xl shadow-2xl border border-slate-700 overflow-hidden flex flex-col relative transition-all duration-300 hover:shadow-indigo-500/10">
      
      {/* Header Badge */}
      <div className="bg-slate-900/80 backdrop-blur-sm p-4 border-b border-slate-700 flex justify-between items-center sticky top-0 z-10">
        <span className={`px-3 py-1 rounded text-xs font-bold uppercase tracking-wider shadow-sm
            ${question.difficulty === 'CONCEPT' ? 'bg-blue-900/50 text-blue-300 border border-blue-800' : ''}
            ${question.difficulty === 'PRACTICE' ? 'bg-emerald-900/50 text-emerald-300 border border-emerald-800' : ''}
            ${question.difficulty === 'ADVANCED' ? 'bg-purple-900/50 text-purple-300 border border-purple-800' : ''}
            ${question.difficulty === 'CHALLENGE' ? 'bg-rose-900/50 text-rose-300 border border-rose-800' : ''}
        `}>
            {question.difficulty}
        </span>
        <button 
            onClick={() => setShowHint(!showHint)}
            className={`text-sm flex items-center gap-1.5 px-3 py-1.5 rounded-full transition-all border
                ${showHint 
                    ? 'bg-yellow-500/20 text-yellow-300 border-yellow-500/50' 
                    : 'bg-slate-800 text-slate-400 border-slate-700 hover:bg-slate-700 hover:text-yellow-200'
                }`}
        >
            <span>{showHint ? '💡 隐藏提示' : '💡 查看提示'}</span>
        </button>
      </div>

      {/* Hint Section */}
      {showHint && (
        <div className="bg-yellow-900/20 border-b border-yellow-500/20 p-4 animate-in slide-in-from-top-2">
            <p className="text-yellow-200 text-sm flex gap-2">
                <span className="font-bold">提示:</span>
                {question.hint}
            </p>
        </div>
      )}

      {/* Question Body */}
      <div className="p-6 md:p-8 bg-gradient-to-b from-slate-800/50 to-transparent">
        <p className="text-xl md:text-2xl text-slate-100 leading-relaxed whitespace-pre-wrap font-serif tracking-wide">
            {question.text}
        </p>
      </div>

      {/* Options */}
      <div className="p-6 pt-0 grid grid-cols-1 gap-3">
        {question.options?.map((option, idx) => {
            let btnClass = "relative p-4 rounded-lg border-2 text-left transition-all duration-200 font-mono text-lg flex items-center group ";
            
            if (hasSubmitted) {
                if (idx === question.correctOptionIndex) {
                    btnClass += "bg-emerald-500/20 border-emerald-500 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.3)]";
                } else if (idx === selectedOption) {
                    btnClass += "bg-rose-500/20 border-rose-500 text-rose-300 opacity-80";
                } else {
                    btnClass += "bg-slate-800/50 border-slate-700/50 text-slate-600 opacity-50";
                }
            } else {
                if (selectedOption === idx) {
                    btnClass += "bg-indigo-600/20 border-indigo-500 text-white shadow-[0_0_10px_rgba(99,102,241,0.3)] z-10 scale-[1.01]";
                } else {
                    btnClass += "bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-750 hover:border-slate-500 hover:text-slate-200 hover:pl-5";
                }
            }

            return (
                <button 
                    key={idx}
                    disabled={hasSubmitted}
                    onClick={() => setSelectedOption(idx)}
                    className={btnClass}
                >
                    <span className={`w-8 h-8 flex items-center justify-center rounded-full mr-4 text-sm font-bold transition-colors
                        ${hasSubmitted && idx === question.correctOptionIndex ? 'bg-emerald-500 text-slate-900' : 
                          hasSubmitted && idx === selectedOption ? 'bg-rose-500 text-white' :
                          selectedOption === idx ? 'bg-indigo-500 text-white' : 'bg-slate-700 text-slate-500 group-hover:bg-slate-600'}
                    `}>
                        {String.fromCharCode(65 + idx)}
                    </span>
                    {option}
                </button>
            );
        })}
      </div>

      {/* Footer / Actions */}
      <div className="p-6 border-t border-slate-700 bg-slate-900/50 flex flex-col gap-4">
        {!hasSubmitted ? (
            <button 
                onClick={handleSubmit}
                disabled={selectedOption === null}
                className={`w-full py-4 rounded-xl font-bold text-white shadow-lg transition-all tracking-widest uppercase text-sm
                    ${selectedOption === null 
                        ? 'bg-slate-800 text-slate-600 cursor-not-allowed' 
                        : 'bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 hover:shadow-indigo-500/25 hover:scale-[1.02] active:scale-[0.98]'
                    }
                `}
            >
                提交答案 (Submit)
            </button>
        ) : (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                {isCorrect ? (
                    <div className="p-4 bg-emerald-500/10 border border-emerald-500/30 rounded-lg mb-4 flex items-center justify-center gap-3">
                        <span className="text-2xl">🎉</span>
                        <span className="text-emerald-400 font-bold text-lg">回答正确!</span>
                    </div>
                ) : (
                    <div className="space-y-4">
                        <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-lg flex items-center justify-center gap-3">
                            <span className="text-2xl">❌</span>
                            <span className="text-rose-400 font-bold text-lg">遗憾，答错了</span>
                        </div>
                        
                        <div className="bg-slate-800 p-5 rounded-lg border border-slate-600 text-slate-300 text-sm leading-relaxed whitespace-pre-line">
                             <div className="flex items-center gap-2 mb-3 border-b border-slate-700 pb-2">
                                <svg className="w-5 h-5 text-yellow-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"/></svg>
                                <span className="font-bold text-white text-base">详细解析</span>
                             </div>
                             <div className="pl-2 border-l-2 border-slate-600">
                                {question.explanation}
                             </div>
                        </div>

                        {/* Self Reflection Section */}
                        <div className="bg-slate-800/50 p-4 rounded-lg border border-slate-700">
                            <h4 className="text-slate-300 font-bold mb-3 text-sm text-center">🤔 请分析错误原因:</h4>
                            <div className="flex flex-wrap gap-2 justify-center">
                                {WEAKNESS_TYPES.map((type) => (
                                    <button
                                        key={type.id}
                                        onClick={() => setSelectedWeakness(type.id)}
                                        className={`px-3 py-2 rounded text-xs md:text-sm font-medium transition-all
                                            ${selectedWeakness === type.id 
                                                ? 'bg-indigo-500 text-white ring-2 ring-indigo-300 shadow-md scale-105' 
                                                : 'bg-slate-700 text-slate-400 hover:bg-slate-600 hover:text-white'}
                                        `}
                                    >
                                        {type.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <button 
                            onClick={handleNext}
                            disabled={!selectedWeakness}
                            className={`w-full py-3 rounded-lg font-bold transition-all flex items-center justify-center gap-2
                                ${selectedWeakness 
                                    ? 'bg-gradient-to-r from-slate-600 to-slate-500 hover:from-slate-500 hover:to-slate-400 text-white shadow-lg cursor-pointer' 
                                    : 'bg-slate-800 text-slate-600 cursor-not-allowed'}
                            `}
                         >
                            <span>{selectedWeakness ? '提交分析并继续' : '请先选择错误原因'}</span>
                            <span>&rarr;</span>
                         </button>
                    </div>
                )}
            </div>
        )}
      </div>
    </div>
  );
};
