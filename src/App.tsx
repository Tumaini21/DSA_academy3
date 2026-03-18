import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Moon, 
  Sun, 
  Home, 
  BookOpen, 
  Trophy, 
  ArrowLeft,
  Star,
  GraduationCap,
  Gamepad2,
  Lightbulb,
  RotateCcw
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { AikoCharacter, AikoSpeechBubble } from '@/components/aiko';
import { TopicCard } from '@/components/TopicCard';
import { QuizQuestionComponent } from '@/components/QuizQuestion';
import { 
  ArrayVisualization,
  LinkedListVisualization,
  StackVisualization,
  QueueVisualization,
  SortingVisualization,
  TreeVisualization,
  GraphVisualization,
} from '@/components/visualizations';
import { topics, getTopicById, getQuizQuestions } from '@/lib/topics';
import type { TopicId, QuizQuestion, TopicProgress, UserProgress } from '@/types';

// Page types
type Page = 'landing' | 'dashboard' | 'topic' | 'quiz' | 'quiz-result';
type GameMode = 'visual' | 'guided' | 'challenge';

function App() {
  // State
  const [currentPage, setCurrentPage] = useState<Page>('landing');
  const [selectedTopic, setSelectedTopic] = useState<TopicId | null>(null);
  const [gameMode, setGameMode] = useState<GameMode>('visual');
  const [darkMode, setDarkMode] = useState(false);
  const [userProgress, setUserProgress] = useState<UserProgress>({
    topics: {} as Record<TopicId, TopicProgress>,
    totalScore: 0,
    streakDays: 1,
    perfectStreak: 0,
    lastPlayed: new Date().toISOString(),
  });
  
  // Quiz state
  const [quizQuestions, setQuizQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [lives, setLives] = useState(3);
  const [, setQuizAnswers] = useState<boolean[]>([]);
  
  // Refs to avoid stale closures
  const quizScoreRef = useRef(quizScore);
  const livesRef = useRef(lives);
  
  useEffect(() => { quizScoreRef.current = quizScore; }, [quizScore]);
  useEffect(() => { livesRef.current = lives; }, [lives]);

  // Load progress from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('dsaAcademyProgress');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setUserProgress(parsed);
      } catch (e) {
        console.error('Failed to load progress:', e);
      }
    }
  }, []);

  // Save progress to localStorage
  useEffect(() => {
    localStorage.setItem('dsaAcademyProgress', JSON.stringify(userProgress));
  }, [userProgress]);

  // Toggle dark mode
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  const getTopicProgress = (topicId: TopicId): number => {
    return userProgress.topics[topicId]?.progress || 0;
  };

  const isTopicCompleted = (topicId: TopicId): boolean => {
    return userProgress.topics[topicId]?.completed || false;
  };

  const handleTopicClick = (topicId: TopicId) => {
    // All topics are freely accessible - no locking
    setSelectedTopic(topicId);
    setCurrentPage('topic');
  };

  const startQuiz = (topicId: TopicId) => {
    const questions = getQuizQuestions(topicId);
    setQuizQuestions(questions);
    setCurrentQuestionIndex(0);
    setQuizScore(0);
    setLives(3);
    setQuizAnswers([]);
    setCurrentPage('quiz');
  };

  const handleQuizAnswer = (isCorrect: boolean) => {
    setQuizAnswers(prev => [...prev, isCorrect]);
    if (isCorrect) {
      setQuizScore(prev => prev + 1);
      setUserProgress(prev => ({
        ...prev,
        perfectStreak: prev.perfectStreak + 1,
      }));
    } else {
      setLives(prev => prev - 1);
      setUserProgress(prev => ({
        ...prev,
        perfectStreak: 0,
      }));
    }
  };

  const handleQuizNext = () => {
    const currentScore = quizScoreRef.current;
    const currentLives = livesRef.current;
    const isLastQuestion = currentQuestionIndex >= quizQuestions.length - 1;
    const isGameOver = currentLives <= 0;
    
    if (!isLastQuestion && !isGameOver) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      // Quiz complete
      const finalScore = currentScore;
      const totalQuestions = quizQuestions.length;
      const percentage = Math.round((finalScore / totalQuestions) * 100);
      
      // Update progress
      if (selectedTopic) {
        setUserProgress(prev => ({
          ...prev,
          topics: {
            ...prev.topics,
            [selectedTopic]: {
              topicId: selectedTopic,
              progress: percentage >= 70 ? 100 : Math.max(getTopicProgress(selectedTopic), percentage),
              completed: percentage >= 70,
              quizScore: percentage,
              quizAttempts: (prev.topics[selectedTopic]?.quizAttempts || 0) + 1,
              lastAccessed: new Date().toISOString(),
            },
          },
          totalScore: prev.totalScore + finalScore * 10,
        }));
      }
      
      setCurrentPage('quiz-result');
    }
  };

  const restartQuiz = () => {
    if (selectedTopic) {
      startQuiz(selectedTopic);
    }
  };

  // Landing Page
  const LandingPage = () => (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen bg-gradient-anime dark:bg-gradient-dark flex flex-col items-center justify-center p-4 relative overflow-hidden"
    >
      {/* Floating decorations */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute text-pink-300/30 dark:text-pink-500/20"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
            animate={{
              y: [0, -30, 0],
              opacity: [0.3, 0.6, 0.3],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
          >
            {['✦', '★', '✧', '♪', '◆'][i % 5]}
          </motion.div>
        ))}
      </div>

      <div className="flex flex-col md:flex-row items-center gap-8 z-10 max-w-5xl w-full">
        {/* Aiko character */}
        <motion.div
          initial={{ scale: 0, rotate: -10 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        >
          <AikoCharacter expression="excited" size="xl" />
        </motion.div>

        {/* Content */}
        <div className="text-center md:text-left">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <h1 className="text-5xl md:text-7xl font-black mb-4">
              <span className="text-gradient">DSA Academy</span>
            </h1>
            <p className="text-xl md:text-2xl text-slate-600 dark:text-slate-300 mb-2">
              Learn Data Structures & Algorithms
            </p>
            <p className="text-lg text-pink-500 dark:text-pink-400 font-medium mb-8">
              with your personal anime sensei! ♪
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start"
          >
            <Button
              onClick={() => setCurrentPage('dashboard')}
              size="lg"
              className="bg-gradient-to-r from-pink-500 to-purple-500 hover:from-pink-600 hover:to-purple-600 text-white px-8 py-6 text-lg font-bold rounded-2xl shadow-lg hover:shadow-xl transition-all"
            >
              <GraduationCap className="w-5 h-5 mr-2" />
              Start Learning
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="border-2 border-pink-300 dark:border-pink-700 text-pink-600 dark:text-pink-400 px-8 py-6 text-lg font-bold rounded-2xl"
            >
              <Gamepad2 className="w-5 h-5 mr-2" />
              How to Play
            </Button>
          </motion.div>

          {/* Stats preview */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="mt-8 flex gap-6 justify-center md:justify-start"
          >
            <div className="text-center">
              <div className="text-2xl font-bold text-pink-500">7</div>
              <div className="text-xs text-slate-500">Topics</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-500">50+</div>
              <div className="text-xs text-slate-500">Questions</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-500">3</div>
              <div className="text-xs text-slate-500">Game Modes</div>
            </div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );

  // Dashboard Page
  const DashboardPage = () => {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="min-h-screen bg-gradient-to-b from-pink-50/50 to-purple-50/50 dark:from-slate-900 dark:to-slate-800 p-4 md:p-8"
      >
        {/* Header */}
        <header className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setCurrentPage('landing')}
              className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <Home className="w-6 h-6 text-slate-600 dark:text-slate-400" />
            </button>
            <h1 className="text-2xl font-bold text-slate-800 dark:text-slate-100">
              Academy Hub
            </h1>
          </div>
          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 px-4 py-2 bg-white dark:bg-slate-800 rounded-xl shadow-sm">
              <Trophy className="w-5 h-5 text-yellow-500" />
              <span className="font-bold text-slate-700 dark:text-slate-300">
                {userProgress.totalScore.toLocaleString()} XP
              </span>
            </div>
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {darkMode ? (
                <Sun className="w-6 h-6 text-yellow-500" />
              ) : (
                <Moon className="w-6 h-6 text-slate-600" />
              )}
            </button>
          </div>
        </header>

        {/* Welcome section with Aiko */}
        <div className="flex flex-col md:flex-row items-center gap-6 mb-10">
          <AikoCharacter expression="happy" size="md" />
          <AikoSpeechBubble
            text="Ready to learn, senpai?"
            subtext="All topics are freely accessible - pick any that interests you! ♪"
            emotion="happy"
            size="md"
          />
        </div>

        {/* All Topics Grid - No locking, no grouping */}
        <div className="max-w-6xl mx-auto">
          <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100 mb-4">
            All Topics
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {topics.map((topic, index) => (
              <TopicCard
                key={topic.id}
                topic={topic}
                progress={getTopicProgress(topic.id)}
                isCompleted={isTopicCompleted(topic.id)}
                onClick={() => handleTopicClick(topic.id)}
                index={index}
              />
            ))}
          </div>
        </div>
      </motion.div>
    );
  };

  // Topic Detail Page
  const TopicPage = () => {
    const topic = selectedTopic ? getTopicById(selectedTopic) : null;
    if (!topic) return null;

    const renderVisualization = () => {
      switch (topic.id) {
        case 'arrays':
          return <ArrayVisualization mode={gameMode === 'visual' ? 'teaching' : gameMode === 'guided' ? 'guided' : 'practice'} />;
        case 'linked-lists':
          return <LinkedListVisualization mode={gameMode === 'visual' ? 'teaching' : gameMode === 'guided' ? 'guided' : 'practice'} />;
        case 'stack':
          return <StackVisualization mode={gameMode === 'visual' ? 'teaching' : gameMode === 'guided' ? 'guided' : 'practice'} />;
        case 'queues':
          return <QueueVisualization mode={gameMode === 'visual' ? 'teaching' : gameMode === 'guided' ? 'guided' : 'practice'} />;
        case 'sorting':
          return <SortingVisualization mode={gameMode === 'visual' ? 'teaching' : gameMode === 'guided' ? 'guided' : 'practice'} />;
        case 'trees':
          return <TreeVisualization mode={gameMode === 'visual' ? 'teaching' : gameMode === 'guided' ? 'guided' : 'practice'} />;
        case 'graphs':
          return <GraphVisualization mode={gameMode === 'visual' ? 'teaching' : gameMode === 'guided' ? 'guided' : 'practice'} />;
        default:
          return null;
      }
    };

    const getAikoMessage = () => {
      switch (gameMode) {
        case 'visual':
          return {
            text: 'Watch and learn!',
            subtext: 'I\'ll explain everything step by step.',
            expression: 'happy' as const,
          };
        case 'guided':
          return {
            text: 'Let\'s practice together!',
            subtext: 'Follow my instructions and try it yourself.',
            expression: 'thinking' as const,
          };
        case 'challenge':
          return {
            text: 'Ready for a challenge?',
            subtext: 'Test your knowledge with some questions!',
            expression: 'determined' as const,
          };
      }
    };

    const aikoMsg = getAikoMessage();

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="min-h-screen bg-gradient-to-b from-pink-50/50 to-purple-50/50 dark:from-slate-900 dark:to-slate-800"
      >
        {/* Header */}
        <header className="flex items-center justify-between p-4 md:p-6 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setCurrentPage('dashboard')}
              className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <ArrowLeft className="w-6 h-6 text-slate-600 dark:text-slate-400" />
            </button>
            <div>
              <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">
                {topic.name}
              </h1>
              <div className="flex items-center gap-2 text-sm text-slate-500">
                {[...Array(topic.difficultyStars)].map((_, i) => (
                  <Star key={i} className="w-3 h-3 text-yellow-400 fill-yellow-400" />
                ))}
                <span className="capitalize">{topic.difficulty}</span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setDarkMode(!darkMode)}
              className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              {darkMode ? (
                <Sun className="w-5 h-5 text-yellow-500" />
              ) : (
                <Moon className="w-5 h-5 text-slate-600" />
              )}
            </button>
          </div>
        </header>

        <div className="flex flex-col lg:flex-row">
          {/* Left sidebar - Mode selection */}
          <aside className="lg:w-64 p-4 border-r border-slate-200 dark:border-slate-700">
            <div className="space-y-3">
              <p className="text-sm font-medium text-slate-500 mb-3">Learning Mode</p>
              
              <button
                onClick={() => setGameMode('visual')}
                className={`
                  w-full p-4 rounded-xl border-2 text-left transition-all
                  ${gameMode === 'visual'
                    ? 'border-pink-500 bg-pink-50 dark:bg-pink-900/20'
                    : 'border-slate-200 dark:border-slate-700 hover:border-pink-300'
                  }
                `}
              >
                <div className="flex items-center gap-3">
                  <div className={`
                    w-10 h-10 rounded-lg flex items-center justify-center
                    ${gameMode === 'visual' ? 'bg-pink-500' : 'bg-slate-200 dark:bg-slate-700'}
                  `}>
                    <BookOpen className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className={`font-semibold ${gameMode === 'visual' ? 'text-pink-600' : 'text-slate-700 dark:text-slate-300'}`}>
                      Visual Teaching
                    </p>
                    <p className="text-xs text-slate-500">Learn with animations</p>
                  </div>
                </div>
              </button>

              <button
                onClick={() => setGameMode('guided')}
                className={`
                  w-full p-4 rounded-xl border-2 text-left transition-all
                  ${gameMode === 'guided'
                    ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/20'
                    : 'border-slate-200 dark:border-slate-700 hover:border-purple-300'
                  }
                `}
              >
                <div className="flex items-center gap-3">
                  <div className={`
                    w-10 h-10 rounded-lg flex items-center justify-center
                    ${gameMode === 'guided' ? 'bg-purple-500' : 'bg-slate-200 dark:bg-slate-700'}
                  `}>
                    <Lightbulb className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className={`font-semibold ${gameMode === 'guided' ? 'text-purple-600' : 'text-slate-700 dark:text-slate-300'}`}>
                      Guided Practice
                    </p>
                    <p className="text-xs text-slate-500">Step-by-step exercises</p>
                  </div>
                </div>
              </button>

              <button
                onClick={() => startQuiz(topic.id)}
                className={`
                  w-full p-4 rounded-xl border-2 text-left transition-all
                  ${gameMode === 'challenge'
                    ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20'
                    : 'border-slate-200 dark:border-slate-700 hover:border-amber-300'
                  }
                `}
              >
                <div className="flex items-center gap-3">
                  <div className={`
                    w-10 h-10 rounded-lg flex items-center justify-center
                    ${gameMode === 'challenge' ? 'bg-amber-500' : 'bg-slate-200 dark:bg-slate-700'}
                  `}>
                    <Trophy className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <p className={`font-semibold ${gameMode === 'challenge' ? 'text-amber-600' : 'text-slate-700 dark:text-slate-300'}`}>
                      Challenge Mode
                    </p>
                    <p className="text-xs text-slate-500">Test your knowledge</p>
                  </div>
                </div>
              </button>
            </div>

            {/* Progress */}
            <div className="mt-8 p-4 bg-white dark:bg-slate-800 rounded-xl">
              <p className="text-sm text-slate-500 mb-2">Your Progress</p>
              <div className="flex items-center justify-between mb-2">
                <span className="font-bold text-slate-700 dark:text-slate-300">
                  {getTopicProgress(topic.id)}%
                </span>
              </div>
              <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${getTopicProgress(topic.id)}%` }}
                  className="h-full bg-gradient-to-r from-pink-500 to-purple-500"
                />
              </div>
            </div>
          </aside>

          {/* Main content */}
          <main className="flex-1 p-4 md:p-8">
            <div className="max-w-4xl mx-auto">
              {/* Aiko and message */}
              <div className="flex flex-col sm:flex-row items-center gap-4 mb-6">
                <AikoCharacter expression={aikoMsg.expression} size="sm" />
                <AikoSpeechBubble
                  text={aikoMsg.text}
                  subtext={aikoMsg.subtext}
                  emotion="happy"
                  size="md"
                />
              </div>

              {/* Visualization */}
              <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-lg p-6">
                {renderVisualization()}
              </div>
            </div>
          </main>
        </div>
      </motion.div>
    );
  };

  // Quiz Page
  const QuizPage = () => {
    if (quizQuestions.length === 0 || lives <= 0) return null;

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="min-h-screen bg-gradient-to-b from-amber-50/50 to-orange-50/50 dark:from-slate-900 dark:to-slate-800 p-4 md:p-8"
      >
        {/* Header */}
        <header className="flex items-center justify-between mb-6">
          <button
            onClick={() => setCurrentPage('topic')}
            className="p-2 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <ArrowLeft className="w-6 h-6 text-slate-600 dark:text-slate-400" />
          </button>
          <h1 className="text-xl font-bold text-slate-800 dark:text-slate-100">
            Challenge Mode
          </h1>
          <div className="w-10" />
        </header>

        {/* Quiz content */}
        <div className="max-w-3xl mx-auto">
          <QuizQuestionComponent
            key={`question-${currentQuestionIndex}`}
            question={quizQuestions[currentQuestionIndex]}
            questionNumber={currentQuestionIndex + 1}
            totalQuestions={quizQuestions.length}
            lives={lives}
            onAnswer={handleQuizAnswer}
            onNext={handleQuizNext}
          />
        </div>
      </motion.div>
    );
  };

  // Quiz Result Page
  const QuizResultPage = () => {
    const topic = selectedTopic ? getTopicById(selectedTopic) : null;
    const percentage = Math.round((quizScore / quizQuestions.length) * 100);
    const passed = percentage >= 70;

    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="min-h-screen bg-gradient-to-b from-pink-50/50 to-purple-50/50 dark:from-slate-900 dark:to-slate-800 flex items-center justify-center p-4"
      >
        <div className="max-w-md w-full">
          {/* Aiko */}
          <div className="flex justify-center mb-6">
            <AikoCharacter 
              expression={passed ? 'proud' : 'gentle'} 
              size="lg" 
            />
          </div>

          {/* Result card */}
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className={`
              rounded-3xl p-8 text-center
              ${passed 
                ? 'bg-gradient-to-br from-green-100 to-emerald-100 dark:from-green-900/30 dark:to-emerald-900/30' 
                : 'bg-gradient-to-br from-amber-100 to-orange-100 dark:from-amber-900/30 dark:to-orange-900/30'
              }
            `}
          >
            {/* Score circle */}
            <div className="relative w-32 h-32 mx-auto mb-6">
              <svg className="w-full h-full transform -rotate-90">
                <circle
                  cx="64"
                  cy="64"
                  r="56"
                  stroke="currentColor"
                  strokeWidth="12"
                  fill="none"
                  className="text-white/50"
                />
                <motion.circle
                  cx="64"
                  cy="64"
                  r="56"
                  stroke="currentColor"
                  strokeWidth="12"
                  fill="none"
                  strokeLinecap="round"
                  initial={{ strokeDasharray: '0 351.86' }}
                  animate={{ strokeDasharray: `${(percentage / 100) * 351.86} 351.86` }}
                  transition={{ duration: 1, delay: 0.3 }}
                  className={passed ? 'text-green-500' : 'text-amber-500'}
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-3xl font-black text-slate-800 dark:text-slate-100">
                  {percentage}%
                </span>
              </div>
            </div>

            {/* Result text */}
            <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-100 mb-2">
              {passed ? 'Congratulations! 🎉' : 'Good Try! 💪'}
            </h2>
            <p className="text-slate-600 dark:text-slate-400 mb-6">
              {passed 
                ? `You passed the ${topic?.name} quiz!` 
                : `You scored ${quizScore}/${quizQuestions.length}. Try again to pass!`
              }
            </p>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-4 mb-6">
              <div className="bg-white/50 dark:bg-slate-800/50 rounded-xl p-3">
                <div className="text-2xl font-bold text-green-600">{quizScore}</div>
                <div className="text-xs text-slate-500">Correct</div>
              </div>
              <div className="bg-white/50 dark:bg-slate-800/50 rounded-xl p-3">
                <div className="text-2xl font-bold text-red-600">
                  {quizQuestions.length - quizScore}
                </div>
                <div className="text-xs text-slate-500">Wrong</div>
              </div>
              <div className="bg-white/50 dark:bg-slate-800/50 rounded-xl p-3">
                <div className="text-2xl font-bold text-purple-600">
                  +{quizScore * 10}
                </div>
                <div className="text-xs text-slate-500">XP Earned</div>
              </div>
            </div>

            {/* Buttons */}
            <div className="space-y-3">
              {!passed && (
                <Button
                  onClick={restartQuiz}
                  className="w-full py-5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600"
                >
                  <RotateCcw className="w-5 h-5 mr-2" />
                  Try Again
                </Button>
              )}
              <Button
                onClick={() => setCurrentPage('dashboard')}
                variant="outline"
                className="w-full py-5 rounded-xl"
              >
                Back to Dashboard
              </Button>
            </div>
          </motion.div>
        </div>
      </motion.div>
    );
  };

  return (
    <AnimatePresence mode="wait">
      {currentPage === 'landing' && <LandingPage key="landing" />}
      {currentPage === 'dashboard' && <DashboardPage key="dashboard" />}
      {currentPage === 'topic' && <TopicPage key="topic" />}
      {currentPage === 'quiz' && <QuizPage key="quiz" />}
      {currentPage === 'quiz-result' && <QuizResultPage key="quiz-result" />}
    </AnimatePresence>
  );
}

export default App;
