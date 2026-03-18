import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowRight, ArrowLeft, Eye, RotateCcw, ChevronRight, ChevronLeft } from 'lucide-react';
import { AikoSpeechBubble } from '@/components/aiko';

interface QueueElement {
  id: number;
  value: string;
}

interface QueueVisualizationProps {
  mode?: 'teaching' | 'guided' | 'practice';
  onStepComplete?: () => void;
}

// Comprehensive teaching content for Queue
const teachingSteps = [
  {
    title: "What is a Queue?",
    aikoText: "A queue is like a line at a movie theater! First person in line is the first to get a ticket. This is FIFO - First In, First Out!",
    subtext: "Queues are everywhere: print job scheduling, CPU task scheduling, BFS graph traversal, and more!",
  },
  {
    title: "The FIFO Principle",
    aikoText: "The FIRST element that joined the queue is the FIRST one to leave. Fair and orderly! The FRONT is where we dequeue, the REAR is where we enqueue.",
    subtext: "FIFO: First In, First Out. The oldest element always gets served first.",
  },
  {
    title: "Enqueue Operation - O(1)",
    aikoText: "Enqueue adds an element to the REAR of the queue. It's O(1) with proper implementation using a circular array or linked list!",
    subtext: "Enqueue: Add to rear. With a tail pointer, this is instant O(1). No shifting needed!",
  },
  {
    title: "Dequeue Operation - O(1)",
    aikoText: "Dequeue removes from the FRONT. Also O(1)! But watch out for Queue Underflow - dequeuing from an empty queue!",
    subtext: "Dequeue: Remove from front. Returns the oldest element. Always check isEmpty() first!",
  },
  {
    title: "Peek/Front Operation - O(1)",
    aikoText: "Peek lets you see who's at the front without removing them. All queue operations are O(1) - super efficient!",
    subtext: "Peek: View front element. Great for checking the next item to be processed.",
  },
  {
    title: "Circular Queue - Space Efficiency",
    aikoText: "In a circular queue, when elements dequeue from front, that space can be reused at the rear! No wasted space!",
    subtext: "Circular queues wrap around, eliminating the 'shifting problem' of linear array-based queues.",
  },
  {
    title: "Queue vs Stack",
    aikoText: "Stack = LIFO (pile of plates). Queue = FIFO (line of people). Choose based on your needs!",
    subtext: "Use stacks for undo/redo, recursion. Use queues for fair scheduling, BFS, buffering.",
  },
  {
    title: "Real-World Applications",
    aikoText: "Queues power: Printer job scheduling, Customer service lines, Breadth-First Search, CPU process scheduling, Message queues!",
    subtext: "Anytime you need fair, ordered processing - use a queue!",
  },
  {
    title: "Priority Queue - Special Variant",
    aikoText: "A priority queue serves elements by priority, not arrival order. Higher priority jumps the line! Used in Dijkstra's algorithm.",
    subtext: "Implemented with heaps. Enqueue/Dequeue become O(log n) but you get priority-based ordering!",
  },
];

export function QueueVisualization({ mode = 'practice', onStepComplete }: QueueVisualizationProps) {
  const [queue, setQueue] = useState<QueueElement[]>([
    { id: 1, value: 'A' },
    { id: 2, value: 'B' },
    { id: 3, value: 'C' },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);
  const [message, setMessage] = useState('');
  const [highlightFront, setHighlightFront] = useState(false);
  const [highlightRear, setHighlightRear] = useState(false);
  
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

  const enqueue = async () => {
    if (!inputValue.trim()) {
      setMessage('Please enter a value!');
      return;
    }
    if (queue.length >= 8) {
      setMessage('Queue is full! Cannot enqueue more elements.');
      return;
    }

    setIsAnimating(true);
    setMessage(`Enqueueing "${inputValue}"...`);
    setHighlightRear(true);

    await new Promise(resolve => setTimeout(resolve, 600));

    const newElement: QueueElement = {
      id: Date.now(),
      value: inputValue.trim(),
    };

    setQueue(prev => [...prev, newElement]);
    setMessage(`✓ Successfully enqueued "${inputValue}"!`);
    setInputValue('');
    
    await new Promise(resolve => setTimeout(resolve, 300));
    setHighlightRear(false);
    
    setIsAnimating(false);
    onStepComplete?.();
  };

  const dequeue = async () => {
    if (queue.length === 0) {
      setMessage('Queue is empty! Cannot dequeue.');
      return;
    }

    setIsAnimating(true);
    setMessage('Dequeueing from front...');
    setHighlightFront(true);

    await new Promise(resolve => setTimeout(resolve, 600));

    const dequeuedValue = queue[0].value;
    setQueue(prev => prev.slice(1));
    setMessage(`✓ Dequeued "${dequeuedValue}" from the front!`);
    
    await new Promise(resolve => setTimeout(resolve, 300));
    setHighlightFront(false);
    
    setIsAnimating(false);
    onStepComplete?.();
  };

  const peek = () => {
    if (queue.length === 0) {
      setMessage('Queue is empty! Nothing to peek.');
      return;
    }
    setHighlightFront(true);
    setMessage(`Front of queue: "${queue[0].value}"`);
    setTimeout(() => setHighlightFront(false), 1500);
    onStepComplete?.();
  };

  const reset = () => {
    setQueue([]);
    setMessage('Queue cleared!');
    setInputValue('');
    setHighlightFront(false);
    setHighlightRear(false);
  };

  const currentStep = teachingSteps[teachingStep];

  return (
    <div className="space-y-6">
      {/* Teaching Mode Panel */}
      {showTeaching && currentStep && (
        <div className="bg-gradient-to-r from-cyan-50 to-teal-50 dark:from-cyan-900/20 dark:to-teal-900/20 rounded-2xl p-6 border-2 border-cyan-200 dark:border-cyan-800">
          <div className="flex items-start gap-4">
            <div className="flex-1">
              <h3 className="text-lg font-bold text-cyan-700 dark:text-cyan-400 mb-2">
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
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-cyan-200 dark:border-cyan-800">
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

      {/* Queue Visualization */}
      <div className="space-y-4">
        {/* Front/Rear labels */}
        <div className="flex justify-between px-4">
          <motion.div
            animate={{ x: highlightFront ? [-5, 0, -5] : 0 }}
            className="flex items-center gap-2"
          >
            <span className="text-sm font-bold text-green-500">← FRONT (Dequeue)</span>
          </motion.div>
          <motion.div
            animate={{ x: highlightRear ? [5, 0, 5] : 0 }}
            className="flex items-center gap-2"
          >
            <span className="text-sm font-bold text-purple-500">REAR (Enqueue) →</span>
          </motion.div>
        </div>

        {/* Queue Container */}
        <div className="relative">
          <div className="w-full h-24 border-4 border-slate-300 dark:border-slate-600 rounded-2xl relative bg-gradient-to-r from-slate-50 to-slate-100 dark:from-slate-800 dark:to-slate-900 overflow-hidden flex items-center">
            {/* Queue elements */}
            <div className="flex items-center gap-2 px-4 w-full">
              <AnimatePresence mode="popLayout">
                {queue.map((element, index) => (
                  <motion.div
                    key={element.id}
                    layout
                    initial={{ opacity: 0, x: -50, scale: 0.5 }}
                    animate={{ 
                      opacity: 1, 
                      x: 0, 
                      scale: 1,
                      boxShadow: 
                        (index === 0 && highlightFront) || (index === queue.length - 1 && highlightRear)
                          ? '0 0 25px rgba(255, 105, 180, 0.6)'
                          : index === 0
                          ? '0 0 15px rgba(34, 197, 94, 0.4)'
                          : index === queue.length - 1
                          ? '0 0 15px rgba(168, 85, 247, 0.4)'
                          : '0 4px 10px rgba(0, 0, 0, 0.1)',
                    }}
                    exit={{ 
                      opacity: 0, 
                      x: 50, 
                      scale: 0.5,
                    }}
                    transition={{ 
                      type: 'spring',
                      stiffness: 400,
                      damping: 25,
                    }}
                    className={`
                      w-16 h-16 rounded-xl flex items-center justify-center
                      text-lg font-bold text-white flex-shrink-0
                      ${index === 0 
                        ? 'bg-gradient-to-r from-green-500 to-emerald-500' 
                        : index === queue.length - 1
                        ? 'bg-gradient-to-r from-purple-500 to-pink-500'
                        : 'bg-gradient-to-r from-blue-400 to-cyan-400'
                      }
                    `}
                  >
                    {element.value}
                    
                    {/* Position indicators */}
                    {index === 0 && (
                      <span className="absolute -top-2 left-1/2 -translate-x-1/2 text-[10px] bg-green-500 text-white px-1.5 rounded">
                        F
                      </span>
                    )}
                    {index === queue.length - 1 && queue.length > 1 && (
                      <span className="absolute -top-2 left-1/2 -translate-x-1/2 text-[10px] bg-purple-500 text-white px-1.5 rounded">
                        R
                      </span>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Empty state */}
            {queue.length === 0 && (
              <div className="absolute inset-0 flex items-center justify-center">
                <span className="text-slate-400 text-sm">Empty Queue</span>
              </div>
            )}
          </div>

          {/* Size indicator */}
          <div className="absolute -bottom-8 left-1/2 -translate-x-1/2">
            <span className="text-xs text-slate-500">
              Size: <span className="font-bold text-pink-500">{queue.length}</span> / 8
            </span>
          </div>
        </div>

        {/* FIFO label */}
        <div className="flex justify-center pt-4">
          <div className="px-4 py-2 bg-gradient-to-r from-green-100 to-purple-100 dark:from-green-900/30 dark:to-purple-900/30 rounded-full">
            <span className="text-sm font-bold text-green-600 dark:text-green-400">
              FIFO: First In, First Out
            </span>
          </div>
        </div>
      </div>

      {/* Controls */}
      {mode !== 'teaching' && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 space-y-4">
          <div className="flex flex-wrap gap-3 items-end justify-center">
            <div className="flex gap-2">
              <Input
                placeholder="Value to enqueue"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={isAnimating}
                className="w-32"
                maxLength={8}
              />
              <Button
                onClick={enqueue}
                disabled={isAnimating || !inputValue}
                className="bg-gradient-to-r from-purple-500 to-pink-500"
              >
                <ArrowRight className="w-4 h-4 mr-1" />
                Enqueue
              </Button>
            </div>
            
            <Button
              onClick={dequeue}
              disabled={isAnimating || queue.length === 0}
              variant="outline"
              className="border-green-300 hover:bg-green-50 dark:hover:bg-green-900/20"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Dequeue
            </Button>
            
            <Button
              onClick={peek}
              disabled={isAnimating || queue.length === 0}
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
              : message.includes('empty') || message.includes('full')
              ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
              : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
            }
          `}
        >
          {message}
        </motion.div>
      )}

      {/* Complexity info */}
      <div className="grid grid-cols-2 gap-3 text-center text-sm">
        <div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-3">
          <div className="text-slate-500 text-xs mb-1">Enqueue / Dequeue</div>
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

export default QueueVisualization;
