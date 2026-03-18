import { motion } from 'framer-motion';
import { 
  Grid3X3, 
  Link, 
  Layers, 
  ArrowRightLeft, 
  ArrowUpDown, 
  GitBranch, 
  Network,
  Star,
  CheckCircle2,
  Play
} from 'lucide-react';
import type { Topic } from '@/types';

const iconMap = {
  'Grid3X3': Grid3X3,
  'Link': Link,
  'Layers': Layers,
  'ArrowRightLeft': ArrowRightLeft,
  'ArrowUpDown': ArrowUpDown,
  'GitBranch': GitBranch,
  'Network': Network,
};

interface TopicCardProps {
  topic: Topic;
  progress: number;
  isCompleted: boolean;
  onClick: () => void;
  index: number;
}

export function TopicCard({ 
  topic, 
  progress, 
  isCompleted, 
  onClick,
  index 
}: TopicCardProps) {
  const Icon = iconMap[topic.icon as keyof typeof iconMap] || Grid3X3;
  
  const difficultyColors = {
    beginner: 'from-green-400 to-emerald-500',
    intermediate: 'from-amber-400 to-orange-500',
    advanced: 'from-rose-400 to-pink-500',
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        delay: index * 0.1,
        duration: 0.5,
        type: 'spring',
        stiffness: 100,
      }}
      whileHover={{ y: -8, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="relative overflow-hidden rounded-2xl cursor-pointer"
    >
      {/* Glow effect */}
      <motion.div
        animate={{
          boxShadow: [
            '0 0 20px rgba(255, 105, 180, 0.2)',
            '0 0 40px rgba(255, 105, 180, 0.4)',
            '0 0 20px rgba(255, 105, 180, 0.2)',
          ],
        }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute inset-0 rounded-2xl"
      />

      {/* Card content */}
      <div className="
        relative bg-white dark:bg-slate-800 
        border-2 border-pink-200 dark:border-pink-800
        rounded-2xl p-5 h-full
        transition-colors duration-300
        hover:border-pink-400 dark:hover:border-pink-600
      ">
        {/* Completed badge */}
        {isCompleted && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="absolute top-3 right-3 z-10"
          >
            <div className="bg-gradient-to-r from-green-400 to-emerald-500 text-white p-1.5 rounded-full">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </motion.div>
        )}

        {/* Icon */}
        <div className={`
          w-14 h-14 rounded-xl bg-gradient-to-br ${topic.gradient}
          flex items-center justify-center mb-4
          shadow-lg
        `}>
          <Icon className="w-7 h-7 text-white" />
        </div>

        {/* Title and difficulty */}
        <h3 className="text-lg font-bold text-slate-800 dark:text-slate-100 mb-1">
          {topic.name}
        </h3>
        
        {/* Difficulty stars */}
        <div className="flex items-center gap-1 mb-3">
          {[...Array(3)].map((_, i) => (
            <Star
              key={i}
              className={`w-4 h-4 ${
                i < topic.difficultyStars
                  ? 'text-yellow-400 fill-yellow-400'
                  : 'text-slate-200 dark:text-slate-600'
              }`}
            />
          ))}
          <span className={`
            ml-2 text-xs font-semibold px-2 py-0.5 rounded-full
            bg-gradient-to-r ${difficultyColors[topic.difficulty]}
            text-white
          `}>
            {topic.difficulty.charAt(0).toUpperCase() + topic.difficulty.slice(1)}
          </span>
        </div>

        {/* Description */}
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-4 line-clamp-2">
          {topic.description}
        </p>

        {/* Progress bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">Progress</span>
            <span className="font-semibold text-pink-600 dark:text-pink-400">{progress}%</span>
          </div>
          <div className="relative h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${progress}%` }}
              transition={{ duration: 1, delay: index * 0.1 + 0.3 }}
              className={`
                absolute h-full rounded-full
                bg-gradient-to-r ${topic.gradient}
              `}
            />
          </div>
        </div>

        {/* Start/Continue button */}
        <motion.div
          className="mt-4 flex items-center justify-center gap-2"
          whileHover={{ x: 5 }}
        >
          <span className={`
            text-sm font-semibold
            ${progress === 0 ? 'text-pink-600 dark:text-pink-400' : 'text-slate-600 dark:text-slate-300'}
          `}>
            {progress === 0 ? 'Start Learning' : progress === 100 ? 'Review' : 'Continue'}
          </span>
          <Play className="w-4 h-4 text-pink-500" />
        </motion.div>
      </div>
    </motion.div>
  );
}

export default TopicCard;
