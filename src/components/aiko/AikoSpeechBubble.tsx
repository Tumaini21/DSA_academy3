import { motion, AnimatePresence } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface AikoSpeechBubbleProps {
  text: string;
  subtext?: string;
  emotion?: 'happy' | 'excited' | 'thinking' | 'encouraging' | 'celebratory';
  position?: 'left' | 'right' | 'top' | 'bottom';
  size?: 'sm' | 'md' | 'lg';
  showSparkles?: boolean;
}

const emotionStyles = {
  happy: 'bg-gradient-to-br from-pink-100 to-purple-100 border-pink-300 text-purple-800',
  excited: 'bg-gradient-to-br from-amber-100 to-orange-100 border-amber-300 text-orange-800',
  thinking: 'bg-gradient-to-br from-blue-100 to-cyan-100 border-blue-300 text-blue-800',
  encouraging: 'bg-gradient-to-br from-green-100 to-emerald-100 border-green-300 text-green-800',
  celebratory: 'bg-gradient-to-br from-yellow-100 to-pink-100 border-yellow-300 text-pink-800',
};

const sizeMap = {
  sm: 'max-w-xs text-sm p-3',
  md: 'max-w-sm text-base p-4',
  lg: 'max-w-md text-lg p-5',
};

export function AikoSpeechBubble({
  text,
  subtext,
  emotion = 'happy',
  position = 'left',
  size = 'md',
  showSparkles = true,
}: AikoSpeechBubbleProps) {
  const getArrowPosition = () => {
    switch (position) {
      case 'left':
        return 'left-4 -translate-x-1/2';
      case 'right':
        return 'right-4 translate-x-1/2';
      case 'top':
        return 'top-0 -translate-y-full left-1/2 -translate-x-1/2';
      case 'bottom':
        return 'bottom-0 translate-y-full left-1/2 -translate-x-1/2';
      default:
        return 'left-4 -translate-x-1/2';
    }
  };

  const getArrowRotation = () => {
    switch (position) {
      case 'left':
        return 'rotate-45';
      case 'right':
        return '-rotate-45';
      case 'top':
        return 'rotate-135';
      case 'bottom':
        return '-rotate-135';
      default:
        return 'rotate-45';
    }
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        initial={{ opacity: 0, scale: 0.8, y: 10 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.8, y: -10 }}
        transition={{ type: 'spring', stiffness: 300, damping: 20 }}
        className={`relative ${sizeMap[size]}`}
      >
        {/* Sparkles */}
        {showSparkles && (
          <>
            <motion.div
              className="absolute -top-2 -left-2"
              animate={{ rotate: [0, 360], scale: [0.8, 1.2, 0.8] }}
              transition={{ duration: 3, repeat: Infinity }}
            >
              <Sparkles className="w-4 h-4 text-yellow-400" />
            </motion.div>
            <motion.div
              className="absolute -bottom-1 -right-1"
              animate={{ rotate: [360, 0], scale: [1, 0.7, 1] }}
              transition={{ duration: 2.5, repeat: Infinity }}
            >
              <Sparkles className="w-3 h-3 text-pink-400" />
            </motion.div>
          </>
        )}

        {/* Speech bubble */}
        <div
          className={`
            relative rounded-2xl border-2 shadow-lg
            ${emotionStyles[emotion]}
            ${sizeMap[size]}
          `}
        >
          {/* Text content */}
          <p className="font-semibold leading-relaxed">{text}</p>
          {subtext && (
            <p className="mt-2 text-sm opacity-80">{subtext}</p>
          )}

          {/* Decorative elements */}
          <div className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-white/50" />
          <div className="absolute -bottom-1 -left-1 w-2 h-2 rounded-full bg-white/50" />
        </div>

        {/* Arrow */}
        <div
          className={`
            absolute w-4 h-4 border-2 
            ${position === 'top' || position === 'bottom' ? 'hidden' : 'block'}
            ${emotionStyles[emotion].split(' ').find(c => c.startsWith('border'))}
            ${emotionStyles[emotion].split(' ').find(c => c.startsWith('bg'))?.replace('from-', 'bg-').split(' ')[0] || 'bg-pink-100'}
            ${getArrowPosition()}
            ${getArrowRotation()}
          `}
          style={{
            clipPath: 'polygon(0 0, 100% 0, 0 100%)',
          }}
        />
      </motion.div>
    </AnimatePresence>
  );
}

export default AikoSpeechBubble;
