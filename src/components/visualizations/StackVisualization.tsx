import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Minus, Eye, RotateCcw, ChevronRight, ChevronLeft } from 'lucide-react';
import { AikoSpeechBubble } from '@/components/aiko';

interface StackElement {
  id: number;
  value: string;
}

interface StackVisualizationProps {
  mode?: 'teaching' | 'guided' | 'practice';
  onStepComplete?: () => void;
}

// Comprehensive teaching content for Stack
const teachingSteps = [
  {
    title: "What is a Stack?",
    aikoText: "A stack is like a pile of plates! You can only add or remove from the top. This is called LIFO - Last In, First Out!",
    subtext: "Stacks are fundamental data structures used in function calls, undo operations, and expression parsing.",
  },
  {
    title: "The LIFO Principle",
    aikoText: "The LAST element pushed onto the stack is the FIRST one to be popped off. Watch the top element glow - that's where all action happens!",
    subtext: "LIFO: Last In, First Out. Think of a stack of books - you can only take the top one!",
  },
  {
    title: "Push Operation - O(1)",
    aikoText: "Pushing adds an element to the TOP. It's super fast - O(1) - because we only work with one end!",
    subtext: "Push: Add to top. Time: O(1). Space: O(1). No shifting needed like arrays!",
  },
  {
    title: "Pop Operation - O(1)",
    aikoText: "Popping removes the top element. Also O(1)! But watch out for Stack Underflow - popping from empty stack!",
    subtext: "Pop: Remove from top. Returns the removed element. Check if empty first to avoid underflow!",
  },
  {
    title: "Peek/Top Operation - O(1)",
    aikoText: "Peek lets you SEE the top element without removing it. Great for checking before popping!",
    subtext: "Peek: View top without modification. All stack operations are O(1) - very efficient!",
  },
  {
    title: "Stack Overflow & Underflow",
    aikoText: "Stack Overflow: Trying to push to a full stack. Stack Underflow: Trying to pop from empty stack. Always check boundaries!",
    subtext: "Common errors to handle: Empty stack pop, Full stack push. Use isEmpty() and size checks!",
  },
  {
    title: "Real-World Applications",
    aikoText: "Stacks power: Browser back button, Undo/Redo in editors, Function call stack, Balanced parentheses checking!",
    subtext: "Every time you press Ctrl+Z or navigate back, you're using a stack!",
  },
  {
    title: "Implementation Options",
    aikoText: "Stacks can be implemented with Arrays (fixed size) or Linked Lists (dynamic size). Arrays are faster, linked lists are flexible!",
    subtext: "Array-based: Faster access, fixed capacity. Linked-list: Dynamic size, more memory overhead.",
  },
];

export function StackVisualization({ mode = 'practice', onStepComplete }: StackVisualizationProps) {
  const [stack, setStack] = useState<StackElement[]>([
    { id: 1, value: 'A' },
    { id: 2, value: 'B' },
    { id: 3, value: 'C' },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);
  const [message, setMessage] = useState('');
  const [peekValue, setPeekValue] = useState<string | null>(null);
  
  // Teaching mode state
  const [teachingStep, setTeachingStep] = useState(0);
  const [showTeaching, setShowTeaching] = useState(mode === 'teaching');

  useEffect(() => {
    setShowTeaching(mode === 'teaching');
    if (mode === 'teaching') {
      setTeachingStep(0);
    }
  }, [mode]);

  const nextTeachingStep = () => {
    if (teachingStep < teachingSteps.length - 1) {
      setTeachingStep(prev => prev + 1);
    }
  };

  const prevTeachingStep = () => {
    if (teachingStep > 0) {
      setTeachingStep(prev => prev - 1);
    }
  };

  const push = async () => {
    if (!inputValue.trim()) {
      setMessage('Please enter a value!');
      return;
    }
    if (stack.length >= 8) {
      setMessage('Stack overflow! Maximum capacity reached.');
      return;
    }

    setIsAnimating(true);
    setMessage(`Pushing "${inputValue}" onto the stack...`);
    setPeekValue(null);

    await new Promise(resolve => setTimeout(resolve, 500));

    const newElement: StackElement = {
      id: Date.now(),
      value: inputValue.trim(),
    };

    setStack(prev => [...prev, newElement]);
    setMessage(`✓ Successfully pushed "${inputValue}"!`);
    setInputValue('');
    
    setIsAnimating(false);
    onStepComplete?.();
  };

  const pop = async () => {
    if (stack.length === 0) {
      setMessage('Stack underflow! Cannot pop from empty stack.');
      return;
    }

    setIsAnimating(true);
    setMessage('Popping from the stack...');
    setPeekValue(null);

    await new Promise(resolve => setTimeout(resolve, 600));

    const poppedValue = stack[stack.length - 1].value;
    setStack(prev => prev.slice(0, -1));
    setMessage(`✓ Popped "${poppedValue}" from the stack!`);
    
    setIsAnimating(false);
    onStepComplete?.();
  };

  const peek = () => {
    if (stack.length === 0) {
      setMessage('Stack is empty! Nothing to peek.');
      setPeekValue(null);
      return;
    }

    const topValue = stack[stack.length - 1].value;
    setPeekValue(topValue);
    setMessage(`Top of stack: "${topValue}"`);
    onStepComplete?.();
  };

  const reset = () => {
    setStack([]);
    setMessage('Stack cleared!');
    setPeekValue(null);
    setInputValue('');
  };

  const currentStep = teachingSteps[teachingStep];

  return (
    <div className="space-y-6">
      {/* Teaching Mode Panel */}
      {showTeaching && currentStep && (
        <div className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20 rounded-2xl p-6 border-2 border-blue-200 dark:border-blue-800">
          <div className="flex items-start gap-4">
            <div className="flex-1">
              <h3 className="text-lg font-bold text-blue-700 dark:text-blue-400 mb-2">
                {currentStep.title}
              </h3>
              <AikoSpeechBubble
                text={currentStep.aikoText}
                subtext={currentStep.subtext}
                emotion="happy"
                size="md"
              />
            </div>
          </div>
          
          {/* Teaching navigation */}
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-blue-200 dark:border-blue-800">
            <Button
              onClick={prevTeachingStep}
              disabled={teachingStep === 0}
              variant="outline"
              size="sm"
            >
              <ChevronLeft className="w-4 h-4 mr-1" />
              Previous
            </Button>
            <span className="text-sm text-slate-500">
              Step {teachingStep + 1} of {teachingSteps.length}
            </span>
            <Button
              onClick={nextTeachingStep}
              disabled={teachingStep === teachingSteps.length - 1}
              variant="outline"
              size="sm"
            >
              Next
              <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        </div>
      )}

      {/* Stack Visualization */}
      <div className="flex flex-col items-center">
        {/* TOP label */}
        <motion.div
          animate={{ x: [0, 5, 0] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="flex items-center gap-2 mb-2"
        >
          <span className="text-sm font-bold text-pink-500">TOP →</span>
        </motion.div>

        {/* Stack Container */}
        <div className="relative">
          {/* Stack tube */}
          <div className="w-32 h-64 border-4 border-slate-300 dark:border-slate-600 border-t-0 rounded-b-2xl relative bg-gradient-to-b from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 overflow-hidden">
            {/* Stack elements */}
            <div className="absolute bottom-0 left-0 right-0 flex flex-col-reverse items-center gap-1 p-2">
              <AnimatePresence mode="popLayout">
                {stack.map((element, index) => (
                  <motion.div
                    key={element.id}
                    layout
                    initial={{ opacity: 0, y: -100, scale: 0.5 }}
                    animate={{ 
                      opacity: 1, 
                      y: 0, 
                      scale: 1,
                      boxShadow: index === stack.length - 1 
                        ? '0 0 25px rgba(255, 105, 180, 0.6)'
                        : '0 4px 10px rgba(0, 0, 0, 0.1)',
                    }}
                    exit={{ 
                      opacity: 0, 
                      y: -100, 
                      scale: 0.5,
                      rotate: 10,
                    }}
                    transition={{ 
                      type: 'spring',
                      stiffness: 400,
                      damping: 25,
                    }}
                    className={`
                      w-24 h-12 rounded-lg flex items-center justify-center
                      text-lg font-bold text-white
                      ${index === stack.length - 1 
                        ? 'bg-gradient-to-r from-pink-500 to-purple-500' 
                        : 'bg-gradient-to-r from-blue-400 to-cyan-400'
                      }
                    `}
                  >
                    {element.value}
                    {index === stack.length - 1 && (
                      <motion.span
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="absolute -right-1 -top-1 w-4 h-4 bg-yellow-400 rounded-full flex items-center justify-center text-[10px] text-yellow-800"
                      >
                        ★
                      </motion.span>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Empty state */}
            {stack.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-slate-400 text-sm">Empty Stack</span>
              </div>
            )}
          </div>

          {/* Side indicators */}
          <div className="absolute -right-16 top-1/2 -translate-y-1/2 space-y-2">
            <div className="text-xs text-slate-500">
              Size: <span className="font-bold text-pink-500">{stack.length}</span>
            </div>
            <div className="text-xs text-slate-500">
              Max: <span className="font-bold">8</span>
            </div>
          </div>
        </div>

        {/* LIFO label */}
        <div className="mt-4 px-4 py-2 bg-gradient-to-r from-pink-100 to-purple-100 dark:from-pink-900/30 dark:to-purple-900/30 rounded-full">
          <span className="text-sm font-bold text-pink-600 dark:text-pink-400">
            LIFO: Last In, First Out
          </span>
        </div>
      </div>

      {/* Controls */}
      {mode !== 'teaching' && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 space-y-4">
          <div className="flex flex-wrap gap-3 items-end justify-center">
            <div className="flex gap-2">
              <Input
                placeholder="Value to push"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={isAnimating}
                className="w-32"
                maxLength={8}
              />
              <Button
                onClick={push}
                disabled={isAnimating || !inputValue}
                className="bg-gradient-to-r from-green-500 to-emerald-500"
              >
                <Plus className="w-4 h-4 mr-1" />
                Push
              </Button>
            </div>
            
            <Button
              onClick={pop}
              disabled={isAnimating || stack.length === 0}
              variant="outline"
              className="border-red-300 hover:bg-red-50 dark:hover:bg-red-900/20"
            >
              <Minus className="w-4 h-4 mr-1" />
              Pop
            </Button>
            
            <Button
              onClick={peek}
              disabled={isAnimating || stack.length === 0}
              variant="outline"
            >
              <Eye className="w-4 h-4 mr-1" />
              Peek
            </Button>
            
            <Button
              onClick={reset}
              disabled={isAnimating}
              variant="ghost"
              size="icon"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Message */}
      {message && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`
            text-center py-3 px-4 rounded-xl font-medium
            ${message.includes('✓') 
              ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400' 
              : message.includes('overflow') || message.includes('underflow')
              ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
              : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
            }
          `}
        >
          {message}
        </motion.div>
      )}

      {/* Peek display */}
      <AnimatePresence>
        {peekValue && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            className="flex justify-center"
          >
            <div className="bg-gradient-to-r from-amber-100 to-orange-100 dark:from-amber-900/30 dark:to-orange-900/30 rounded-xl px-6 py-3">
              <span className="text-sm text-amber-700 dark:text-amber-400">
                Top element: <span className="font-bold text-lg">{peekValue}</span>
              </span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Complexity info */}
      <div className="grid grid-cols-2 gap-3 text-center text-sm">
        <div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-3">
          <div className="text-slate-500 text-xs mb-1">Push / Pop</div>
          <div className="font-bold text-green-600">O(1)</div>
        </div>
        <div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-3">
          <div className="text-slate-500 text-xs mb-1">Peek / isEmpty</div>
          <div className="font-bold text-green-600">O(1)</div>
        </div>
      </div>
    </div>
  );
}

export default StackVisualization;
