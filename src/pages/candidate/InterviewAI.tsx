import React, { useState, useEffect } from 'react';
import { Sparkles, Brain, Award, Play, AlertCircle, Loader2, ArrowRight, Timer, HelpCircle, CheckCircle2 } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { supabase } from '../../lib/supabaseClient';
import { aiService } from '../../services/ai/aiService';
import { MatchScore } from '../../components/common/MatchScore';
import { InterviewQuestionResult, AnswerEvaluationResult } from '../../types';

export const InterviewAI: React.FC = () => {
  const { user } = useAuth();
  
  // States
  const [step, setStep] = useState<'setup' | 'session' | 'feedback'>('setup');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Setup options
  const [jobTitle, setJobTitle] = useState('Frontend Developer');
  const [interviewType, setInterviewType] = useState<'HR' | 'Technical' | 'Behavioral' | 'System Design'>('Technical');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [expLevel, setExpLevel] = useState('Mid Level');

  // Session states
  const [currentIdx, setCurrentIdx] = useState(0);
  const totalQuestions = 5;
  const [history, setHistory] = useState<{ role: 'user' | 'assistant'; content: string }[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<InterviewQuestionResult | null>(null);
  const [answerInput, setAnswerInput] = useState('');
  const [timeLeft, setTimeLeft] = useState(120);

  // Evaluation states
  const [evaluations, setEvaluations] = useState<AnswerEvaluationResult[]>([]);
  const [overallFeedback, setOverallFeedback] = useState<{
    score: number;
    comm: number;
    conf: number;
    tech: number;
    rel: number;
    summary: string;
  } | null>(null);

  // Timer useEffect
  useEffect(() => {
    if (step !== 'session' || timeLeft <= 0) return;
    const timer = setInterval(() => {
      setTimeLeft(t => t - 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [step, timeLeft]);

  // Fetch next question
  const fetchNextQuestion = async (chatHistory: typeof history) => {
    setLoading(true);
    setErrorMsg('');
    try {
      const data = await aiService.generateInterviewQuestion(
        jobTitle,
        interviewType,
        difficulty,
        expLevel,
        chatHistory
      );
      setCurrentQuestion(data);
      setTimeLeft(data.timerSeconds || 120);
      setAnswerInput('');
    } catch (e: any) {
      setErrorMsg(e.message || 'Failed to generate interview question.');
    } finally {
      setLoading(false);
    }
  };

  const handleStartInterview = async () => {
    setHistory([]);
    setEvaluations([]);
    setOverallFeedback(null);
    setCurrentIdx(0);
    setStep('session');
    await fetchNextQuestion([]);
  };

  const handleSubmitAnswer = async () => {
    if (!answerInput.trim() || loading || !currentQuestion) return;

    setLoading(true);
    setErrorMsg('');

    try {
      // 1. Evaluate current answer
      const evalData = await aiService.evaluateInterviewAnswer(
        currentQuestion.question,
        answerInput
      );

      const updatedHistory = [
        ...history,
        { role: 'assistant' as const, content: currentQuestion.question },
        { role: 'user' as const, content: answerInput }
      ];
      setHistory(updatedHistory);
      setEvaluations(prev => [...prev, evalData]);

      const nextIndex = currentIdx + 1;
      if (nextIndex >= totalQuestions) {
        // Complete interview: calculate overall scores
        const allEvals = [...evaluations, evalData];
        const avg = (arr: number[]) => Math.round(arr.reduce((a, b) => a + b, 0) / arr.length);
        
        const finalResults = {
          score: avg(allEvals.map(e => e.overallScore)),
          comm: avg(allEvals.map(e => e.communicationScore)),
          conf: avg(allEvals.map(e => e.confidenceScore)),
          tech: avg(allEvals.map(e => e.technicalScore)),
          rel: avg(allEvals.map(e => e.relevanceScore)),
          summary: `You successfully completed the ${interviewType} interview mock session for a ${jobTitle} role. Your communication and structured answers were strengths, though you can improve technical accuracy on advanced reconciliation topics.`
        };

        setOverallFeedback(finalResults);

        // Save to Supabase
        if (user) {
          await supabase.from('interviews').insert({
            user_id: user.id,
            application_id: '00000000-0000-0000-0000-000000000000', // Mock/standalone identifier
            type: interviewType,
            difficulty: difficulty,
            score: finalResults.score,
            feedback: { details: finalResults, transcript: updatedHistory }
          });
        }

        setStep('feedback');
      } else {
        // Move to next question
        setCurrentIdx(nextIndex);
        await fetchNextQuestion(updatedHistory);
      }
    } catch (e: any) {
      setErrorMsg(e.message || 'Failed to submit answer.');
    } finally {
      setLoading(false);
    }
  };

  const handleSkipQuestion = async () => {
    if (loading || !currentQuestion) return;
    const skippedEval: AnswerEvaluationResult = {
      overallScore: 0,
      communicationScore: 0,
      confidenceScore: 0,
      technicalScore: 0,
      relevanceScore: 0,
      feedback: 'Question skipped by candidate.',
      strengths: [],
      improvements: ['Attempt all questions to evaluate your score.'],
      idealAnswer: 'Skipped question.'
    };
    
    setEvaluations(prev => [...prev, skippedEval]);
    const updatedHistory = [
      ...history,
      { role: 'assistant' as const, content: currentQuestion.question },
      { role: 'user' as const, content: '[Question Skipped]' }
    ];
    setHistory(updatedHistory);

    const nextIndex = currentIdx + 1;
    if (nextIndex >= totalQuestions) {
      setStep('feedback');
    } else {
      setCurrentIdx(nextIndex);
      await fetchNextQuestion(updatedHistory);
    }
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = secs % 60;
    return `${mins}:${remaining < 10 ? '0' : ''}${remaining}`;
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div>
        <h2 className="text-xl md:text-2xl font-bold tracking-tight text-charcoal">
          Interview AI Simulator
        </h2>
        <p className="text-sm text-secondary">
          Interactive mock interview preparation tool powered by Groq.
        </p>
      </div>

      {errorMsg && (
        <div className="p-4 bg-error/5 border border-error/20 rounded-xl text-xs text-error flex items-center gap-2">
          <AlertCircle size={16} />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* 1. SETUP STEP */}
      {step === 'setup' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-5">
            <h3 className="font-bold text-sm tracking-tight text-charcoal pb-2 border-b border-outline-variant">
              Mock Interview Configuration
            </h3>

            {/* Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-secondary uppercase tracking-wider">Target Job Title</label>
                <input
                  type="text"
                  value={jobTitle}
                  onChange={(e) => setJobTitle(e.target.value)}
                  className="w-full h-10 border border-outline-variant bg-surface-low rounded-xl px-3 outline-none text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-secondary uppercase tracking-wider">Experience Level</label>
                <input
                  type="text"
                  value={expLevel}
                  onChange={(e) => setExpLevel(e.target.value)}
                  className="w-full h-10 border border-outline-variant bg-surface-low rounded-xl px-3 outline-none text-xs"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-secondary uppercase tracking-wider">Interview Category</label>
                <select
                  value={interviewType}
                  onChange={(e) => setInterviewType(e.target.value as any)}
                  className="w-full h-10 border border-outline-variant bg-surface-low rounded-xl px-2 outline-none text-xs"
                >
                  <option value="HR">HR / Fitment Round</option>
                  <option value="Technical">Technical Programming</option>
                  <option value="Behavioral">Behavioral Round (STAR)</option>
                  <option value="System Design">System Design Round</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-secondary uppercase tracking-wider">Difficulty Level</label>
                <select
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as any)}
                  className="w-full h-10 border border-outline-variant bg-surface-low rounded-xl px-2 outline-none text-xs"
                >
                  <option value="Easy">Easy</option>
                  <option value="Medium">Medium</option>
                  <option value="Hard">Hard</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleStartInterview}
              className="w-full h-12 bg-primary hover:bg-primary-container text-white font-semibold rounded-xl flex items-center justify-center gap-2 shadow-sm transition-colors text-sm"
            >
              <Play size={16} fill="white" />
              Start Mock Interview
            </button>
          </div>

          <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-sm tracking-tight text-charcoal pb-2 border-b border-outline-variant flex items-center gap-1.5">
              <Brain size={18} className="text-primary" />
              Simulator Guidelines
            </h3>
            <div className="text-xs text-secondary leading-relaxed space-y-3">
              <p>
                The interview consists of <strong>{totalQuestions} AI-generated questions</strong> tailored to your selected role.
              </p>
              <p>
                Each question has a recommended countdown timer. Try to answer in structured paragraph formats.
              </p>
              <p className="bg-primary-fixed/20 p-2.5 rounded-xl border border-primary-fixed text-primary font-semibold">
                You will receive detailed grading and feedback logs upon completion.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 2. INTERVIEW SESSION */}
      {step === 'session' && currentQuestion && (
        <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-5">
          {/* Header Progress */}
          <div className="flex justify-between items-center pb-2 border-b border-outline-variant">
            <div>
              <span className="text-[10px] font-bold text-primary bg-primary-fixed/20 px-2 py-0.5 rounded border border-primary-fixed uppercase tracking-wider">
                Question {currentIdx + 1} of {totalQuestions}
              </span>
              <h3 className="font-extrabold text-sm text-charcoal mt-1 capitalize">{interviewType} Interview ({difficulty})</h3>
            </div>
            <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold ${
              timeLeft < 30 ? 'bg-error/10 text-error animate-pulse' : 'bg-surface-low text-secondary'
            }`}>
              <Timer size={15} />
              {formatTime(timeLeft)}
            </div>
          </div>

          {/* Question Text */}
          <div className="p-4 bg-primary-fixed/10 border border-primary-fixed/30 rounded-xl space-y-2">
            <h4 className="font-bold text-xs text-primary flex items-center gap-1.5">
              <HelpCircle size={15} />
              Interviewer Prompt
            </h4>
            <p className="text-xs text-charcoal font-semibold leading-relaxed">
              {currentQuestion.question}
            </p>
            {currentQuestion.hint && (
              <p className="text-[10px] text-secondary italic">
                Hint: {currentQuestion.hint}
              </p>
            )}
          </div>

          {/* Answer Input */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-secondary uppercase tracking-wider">Your Answer</label>
            <textarea
              value={answerInput}
              onChange={(e) => setAnswerInput(e.target.value)}
              placeholder="Type your response here..."
              rows={6}
              className="w-full p-4 border border-outline-variant bg-surface-low focus:border-primary focus:ring-2 focus:ring-primary-fixed outline-none text-xs rounded-xl transition-all resize-none"
              disabled={loading}
            />
          </div>

          {/* Buttons */}
          <div className="flex justify-between items-center flex-wrap gap-3">
            <button
              onClick={handleSkipQuestion}
              disabled={loading}
              className="px-4 py-2 border border-outline hover:bg-surface-low text-xs font-semibold rounded-xl text-secondary transition-all"
            >
              Skip Question
            </button>
            <button
              onClick={handleSubmitAnswer}
              disabled={!answerInput.trim() || loading}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-primary disabled:bg-surface-container text-white disabled:text-outline text-xs font-semibold rounded-xl shadow-sm transition-all"
            >
              {loading ? (
                <>
                  <Loader2 size={14} className="animate-spin" />
                  Grading...
                </>
              ) : (
                <>
                  Submit Answer
                  <ArrowRight size={14} />
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* 3. EVALUATION FEEDBACK */}
      {step === 'feedback' && overallFeedback && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Match Circle */}
            <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm flex flex-col items-center justify-center text-center space-y-3">
              <h3 className="font-bold text-sm tracking-tight text-charcoal">Overall Interview Score</h3>
              <MatchScore score={overallFeedback.score} size="xl" showLabel={true} />
            </div>

            {/* Category match metrics */}
            <div className="md:col-span-2 bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
              <h3 className="font-bold text-sm tracking-tight text-charcoal pb-2 border-b border-outline-variant">
                Interview Performance Metrics
              </h3>
              
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1">
                  <span className="text-[10px] text-secondary font-bold block">Communication</span>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-surface-container rounded-full overflow-hidden">
                      <div className="h-full bg-primary" style={{ width: `${overallFeedback.comm}%` }} />
                    </div>
                    <span className="text-xs font-bold text-charcoal">{overallFeedback.comm}%</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-secondary font-bold block">Confidence / Delivery</span>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-surface-container rounded-full overflow-hidden">
                      <div className="h-full bg-primary" style={{ width: `${overallFeedback.conf}%` }} />
                    </div>
                    <span className="text-xs font-bold text-charcoal">{overallFeedback.conf}%</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-secondary font-bold block">Technical Knowledge</span>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-surface-container rounded-full overflow-hidden">
                      <div className="h-full bg-primary" style={{ width: `${overallFeedback.tech}%` }} />
                    </div>
                    <span className="text-xs font-bold text-charcoal">{overallFeedback.tech}%</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-secondary font-bold block">Relevance to Role</span>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 h-2 bg-surface-container rounded-full overflow-hidden">
                      <div className="h-full bg-primary" style={{ width: `${overallFeedback.rel}%` }} />
                    </div>
                    <span className="text-xs font-bold text-charcoal">{overallFeedback.rel}%</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Action Summary */}
          <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-3">
            <h3 className="font-bold text-sm tracking-tight text-charcoal pb-1 border-b border-outline-variant">
              General Feedback Summary
            </h3>
            <p className="text-xs leading-relaxed text-secondary">{overallFeedback.summary}</p>
          </div>

          {/* Transcript details */}
          <div className="bg-surface border border-outline-variant rounded-2xl p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-sm tracking-tight text-charcoal pb-2 border-b border-outline-variant">
              Transcript & AI Corrections
            </h3>
            
            <div className="space-y-6">
              {evaluations.map((ev, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-outline-variant bg-surface-low/30 space-y-3">
                  <div className="flex justify-between items-center pb-2 border-b border-outline-variant/65">
                    <span className="font-bold text-xs text-primary">Question {idx + 1} Grading</span>
                    <span className="text-xs font-bold text-tertiary">Score: {ev.overallScore}%</span>
                  </div>
                  
                  <div className="text-xs text-secondary leading-relaxed space-y-2">
                    <p><strong className="text-charcoal block mb-0.5">Feedback:</strong> {ev.feedback}</p>
                    
                    {ev.strengths.length > 0 && (
                      <div>
                        <strong className="text-tertiary block mb-0.5">Strengths:</strong>
                        <ul className="list-disc list-inside pl-1">
                          {ev.strengths.map((s, sIdx) => <li key={sIdx}>{s}</li>)}
                        </ul>
                      </div>
                    )}

                    {ev.improvements.length > 0 && (
                      <div>
                        <strong className="text-error block mb-0.5">Recommended Improvements:</strong>
                        <ul className="list-disc list-inside pl-1">
                          {ev.improvements.map((im, imIdx) => <li key={imIdx}>{im}</li>)}
                        </ul>
                      </div>
                    )}

                    <div className="bg-surface p-3 rounded-lg border border-outline-variant">
                      <strong className="text-primary block mb-1">Ideal Model Answer:</strong>
                      <p className="italic text-charcoal">{ev.idealAnswer}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Retry Button */}
          <div className="flex justify-end pt-2">
            <button
              onClick={() => setStep('setup')}
              className="px-5 py-2.5 bg-primary text-white hover:bg-primary-container text-xs font-semibold rounded-xl shadow-sm transition-all"
            >
              Start New Interview Mock
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
