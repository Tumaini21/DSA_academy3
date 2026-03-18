import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { CheckCircle2, XCircle, Lightbulb, ArrowRight, Trophy, Heart } from 'lucide-react';
import type { QuizQuestion as QuizQuestionType } from '@/types';
import { AikoCharacter, AikoSpeechBubble } from './aiko';

interface QuizQuestionProps {
  question: QuizQuestionType;
  questionNumber: number;
  totalQuestions: number;
  lives: number;
  onAnswer: (isCorrect: boolean) => void;
  onNext: () => void;
}

export function QuizQuestionComponent({
  question,
  questionNumber,
  totalQuestions,
  lives,
  onAnswer,
  onNext,
}: QuizQuestionProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [aikoExpression, setAikoExpression] = useState<'thinking' | 'happy' | 'excited' | 'gentle'>('thinking');
  const [aikoMessage, setAikoMessage] = useState('Take your time and think carefully! ♪');
  const [isTransitioning, setIsTransitioning] = useState(false);
  
  // Reset state when question changes
  useEffect(() => {
    setSelectedAnswer(null);
    setSubmitted(false);
    setShowHint(false);
    setAikoExpression('thinking');
    setAikoMessage('Take your time and think carefully! ♪');
    setIsTransitioning(false);
  }, [question.id]);

  const handleSelect = (index: number) => {
    if (submitted) return;
    setSelectedAnswer(index);
    setAikoExpression('happy');
    setAikoMessage('Good choice! Ready to submit?');
  };

  const handleSubmit = () => {
    if (selectedAnswer === null) return;
    
    setSubmitted(true);
    const isCorrect = selectedAnswer === question.correctAnswer;
    
    if (isCorrect) {
      setAikoExpression('excited');
      setAikoMessage('Wonderful! That\'s correct! ✨');
    } else {
      setAikoExpression('gentle');
      setAikoMessage('Almost there! Let\'s see why... 💪');
    }
    
    onAnswer(isCorrect);
    
    // Auto-advance after 2 seconds
    setTimeout(() => {
      handleNext();
    }, 2000);
  };

  const handleNext = () => {
    setIsTransitioning(true);
    // Small delay for smooth transition and feedback visibility
    setTimeout(() => {
      onNext();
    }, 800);
  };

  const getOptionStyle = (index: number) => {
    if (!submitted) {
      return selectedAnswer === index
        ? 'border-pink-500 bg-pink-50 dark:bg-pink-900/20 ring-2 ring-pink-500'
        : 'border-slate-200 dark:border-slate-700 hover:border-pink-300 hover:bg-slate-50 dark:hover:bg-slate-800';
    }

    if (index === question.correctAnswer) {
      return 'border-green-500 bg-green-50 dark:bg-green-900/20 ring-2 ring-green-500';
    }

    if (index === selectedAnswer && index !== question.correctAnswer) {
      return 'border-red-500 bg-red-50 dark:bg-red-900/20 ring-2 ring-red-500';
    }

    return 'border-slate-200 dark:border-slate-700 opacity-50';
  };

  const getOptionIcon = (index: number) => {
    if (!submitted) return null;
    
    if (index === question.correctAnswer) {
      return <CheckCircle2 className="w-5 h-5 text-green-500" />;
    }
    
    if (index === selectedAnswer && index !== question.correctAnswer) {
      return <XCircle className="w-5 h-5 text-red-500" />;
    }
    
    return null;
  };

  return (
    <div className="space-y-6">
      {/* Header with progress and lives */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="text-sm font-medium text-slate-500">
            Question {questionNumber} of {totalQuestions}
          </div>
          <div className="w-32 h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(questionNumber / totalQuestions) * 100}%` }}
              className="h-full bg-gradient-to-r from-pink-500 to-purple-500"
            />
          </div>
        </div>
        <div className="flex items-center gap-1">
          {[...Array(3)].map((_, i) => (
            <Heart
              key={i}
              className={`w-5 h-5 ${
                i < lives
                  ? 'text-red-500 fill-red-500'
                  : 'text-slate-300 dark:text-slate-600'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Aiko and question */}
      <div className="flex flex-col md:flex-row gap-6 items-start">
        {/* Aiko character */}
        <div className="flex flex-col items-center">
          <AikoCharacter expression={aikoExpression} size="md" />
          <AikoSpeechBubble
            text={aikoMessage}
            emotion={aikoExpression === 'excited' ? 'celebratory' : aikoExpression === 'gentle' ? 'encouraging' : 'happy'}
            size="sm"
          />
        </div>

        {/* Question content */}
        <div className="flex-1 space-y-4">
          {/* Question text */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-white dark:bg-slate-800 rounded-2xl p-5 border-2 border-pink-100 dark:border-pink-900"
          >
            <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-100">
              {question.question}
            </h3>
            {question.type && (
              <span className="inline-block mt-2 text-xs px-2 py-1 rounded-full bg-pink-100 dark:bg-pink-900/30 text-pink-600 dark:text-pink-400">
                {question.type.replace('-', ' ').replace(/\b\w/g, l => l.toUpperCase())}
              </span>
            )}
          </motion.div>

          {/* Options */}
          <div className="space-y-3">
            {question.options.map((option, index) => (
              <motion.button
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                onClick={() => handleSelect(index)}
                disabled={submitted}
                className={`
                  w-full p-4 rounded-xl border-2 text-left transition-all
                  flex items-center justify-between
                  ${getOptionStyle(index)}
                  ${submitted ? 'cursor-default' : 'cursor-pointer'}
                `}
              >
                <div className="flex items-center gap-3">
                  <span className={`
                    w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold
                    ${selectedAnswer === index && !submitted
                      ? 'bg-pink-500 text-white'
                      : submitted && index === question.correctAnswer
                      ? 'bg-green-500 text-white'
                      : submitted && index === selectedAnswer
                      ? 'bg-red-500 text-white'
                      : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                    }
                  `}>
                    {String.fromCharCode(65 + index)}
                  </span>
                  <span className="font-medium text-slate-700 dark:text-slate-300">{option}</span>
                </div>
                {getOptionIcon(index)}
              </motion.button>
            ))}
          </div>

          {/* Hint button */}
          {!submitted && question.hint && (
            <button
              onClick={() => setShowHint(!showHint)}
              className="flex items-center gap-2 text-sm text-amber-600 hover:text-amber-700 transition-colors"
            >
              <Lightbulb className="w-4 h-4" />
              {showHint ? 'Hide hint' : 'Need a hint?'}
            </button>
          )}

          {/* Hint display */}
          <AnimatePresence>
            {showHint && question.hint && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-xl p-3"
              >
                <p className="text-sm text-amber-700 dark:text-amber-400">
                  <span className="font-semibold">Hint:</span> {question.hint}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Explanation (shown after submit if wrong) */}
          <AnimatePresence>
            {submitted && selectedAnswer !== question.correctAnswer && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-4"
              >
                <p className="text-sm text-blue-700 dark:text-blue-400">
                  <span className="font-semibold">Explanation:</span> {question.explanation}
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Submit / Next button */}
          <div className="pt-4">
            {!submitted ? (
              <Button
                onClick={handleSubmit}
                disabled={selectedAnswer === null || isTransitioning}
                className={`
                  w-full py-6 text-lg font-bold rounded-xl transition-all
                  ${selectedAnswer !== null
                    ? 'bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 pulse-glow'
                    : 'bg-slate-300 cursor-not-allowed'
                  }
                `}
              >
                Submit Answer
              </Button>
            ) : (
              <Button
                onClick={handleNext}
                disabled={isTransitioning}
                className="w-full py-6 text-lg font-bold rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600"
              >
                {isTransitioning ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    Loading...
                  </span>
                ) : questionNumber === totalQuestions ? (
                  <>
                    <Trophy className="w-5 h-5 mr-2" />
                    Finish Quiz
                  </>
                ) : (
                  <>
                    Next Question
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </>
                )}
              </Button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default QuizQuestionComponent;
