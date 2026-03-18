export type Difficulty = 'beginner' | 'intermediate' | 'advanced';

export type TopicId = 'arrays' | 'linked-lists' | 'stack' | 'queues' | 'sorting' | 'trees' | 'graphs';

export interface Topic {
  id: TopicId;
  name: string;
  difficulty: Difficulty;
  difficultyStars: number;
  icon: string;
  description: string;
  prerequisites: TopicId[];
  color: string;
  gradient: string;
}

export type GameMode = 'visual' | 'guided' | 'challenge';

export type AikoExpression = 
  | 'happy' 
  | 'thinking' 
  | 'excited' 
  | 'gentle' 
  | 'cheering' 
  | 'proud' 
  | 'surprised'
  | 'winking'
  | 'determined';

export interface QuizQuestion {
  id: number;
  type: 'multiple-choice' | 'visualization' | 'complexity' | 'approach' | 'error-spotting';
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  hint?: string;
  visualData?: any;
}

export interface TopicProgress {
  topicId: TopicId;
  progress: number;
  completed: boolean;
  quizScore: number;
  quizAttempts: number;
  lastAccessed: string;
}

export interface UserProgress {
  topics: Record<TopicId, TopicProgress>;
  totalScore: number;
  streakDays: number;
  perfectStreak: number;
  lastPlayed: string;
}

export interface QuizState {
  currentQuestion: number;
  selectedAnswer: number | null;
  answers: number[];
  score: number;
  lives: number;
  timeStarted: number;
  submitted: boolean;
  showFeedback: boolean;
}

export interface VisualizationStep {
  id: number;
  title: string;
  description: string;
  action: string;
  data: any;
  highlight?: number[];
}
