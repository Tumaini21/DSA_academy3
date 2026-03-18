import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Trash2, Search, RotateCcw, ChevronRight, ChevronLeft } from 'lucide-react';
import { AikoSpeechBubble } from '@/components/aiko';

interface ArrayElement {
  id: number;
  value: number;
  index: number;
  isHighlighted?: boolean;
  isShifting?: boolean;
}

interface ArrayVisualizationProps {
  mode: 'teaching' | 'guided' | 'practice';
  onStepComplete?: () => void;
}

// Comprehensive teaching content for Arrays
const teachingSteps = [
  {
    title: "What is an Array?",
    aikoText: "An array is like a row of numbered lockers! Each locker (element) has an index number starting from 0.",
    subtext: "Arrays store elements in contiguous memory locations, allowing instant access by index.",
    highlight: [0, 1, 2, 3],
  },
  {
    title: "O(1) Random Access - The Superpower!",
    aikoText: "Watch this! To access any element, we calculate its address directly. No searching needed!",
    subtext: "Address = Base Address + (Index × Size). This makes array access O(1) - instant!",
    highlight: [2],
  },
  {
    title: "Insertion - The Shifting Problem",
    aikoText: "Inserting at the beginning? Oh no! Every element must shift right to make room. That's O(n) time.",
    subtext: "In the worst case, inserting at index 0 requires moving all n elements. Inserting at the end is O(1) amortized.",
    highlight: [0, 1, 2, 3],
  },
  {
    title: "Deletion - More Shifting!",
    aikoText: "Deleting also requires shifting! Remove an element, and everything to the right must move left.",
    subtext: "Like insertion, deletion is O(n) in the worst case (deleting first element) and O(1) at the end.",
    highlight: [1, 2, 3],
  },
  {
    title: "Searching - Linear Search O(n)",
    aikoText: "Without knowing the index, we must check each element one by one. This is called Linear Search.",
    subtext: "For unsorted arrays, searching takes O(n) time. Sorted arrays can use Binary Search for O(log n)!",
    highlight: [0, 1, 2, 3],
  },
  {
    title: "Real-World Analogy",
    aikoText: "Think of a theater with numbered seats! You can go directly to seat 15, but adding a new front row means moving everyone back.",
    subtext: "Arrays excel at fast lookups but struggle with insertions/deletions in the middle.",
    highlight: [],
  },
  {
    title: "Common Pitfalls",
    aikoText: "Watch out for: Array Index Out of Bounds, forgetting arrays are 0-indexed, and not handling empty arrays!",
    subtext: "Always check if index >= 0 && index < array.length before accessing!",
    highlight: [],
  },
];

export function ArrayVisualization({ mode, onStepComplete }: ArrayVisualizationProps) {
  const [elements, setElements] = useState<ArrayElement[]>([
    { id: 1, value: 10, index: 0 },
    { id: 2, value: 25, index: 1 },
    { id: 3, value: 40, index: 2 },
    { id: 4, value: 55, index: 3 },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [insertIndex, setInsertIndex] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);
  const [message, setMessage] = useState('');
  
  // Teaching mode state
  const [teachingStep, setTeachingStep] = useState(0);
  const [showTeaching, setShowTeaching] = useState(mode === 'teaching');

  useEffect(() => {
    setShowTeaching(mode === 'teaching');
    if (mode === 'teaching') {
      setTeachingStep(0);
      // Apply initial highlight
      applyTeachingHighlight(0);
    } else {
      setElements(prev => prev.map(el => ({ ...el, isHighlighted: false })));
    }
  }, [mode]);

  const applyTeachingHighlight = (stepIndex: number) => {
    const step = teachingSteps[stepIndex];
    if (step && step.highlight.length > 0) {
      setElements(prev => prev.map((el, i) => ({
        ...el,
        isHighlighted: step.highlight.includes(i),
      })));
    } else {
      setElements(prev => prev.map(el => ({ ...el, isHighlighted: false })));
    }
  };

  const nextTeachingStep = () => {
    if (teachingStep < teachingSteps.length - 1) {
      const nextStep = teachingStep + 1;
      setTeachingStep(nextStep);
      applyTeachingHighlight(nextStep);
    }
  };

  const prevTeachingStep = () => {
    if (teachingStep > 0) {
      const prevStep = teachingStep - 1;
      setTeachingStep(prevStep);
      applyTeachingHighlight(prevStep);
    }
  };

  const resetArray = () => {
    setElements([
      { id: 1, value: 10, index: 0 },
      { id: 2, value: 25, index: 1 },
      { id: 3, value: 40, index: 2 },
      { id: 4, value: 55, index: 3 },
    ]);
    setMessage('');
    if (mode === 'teaching') {
      applyTeachingHighlight(teachingStep);
    }
  };

  const handleInsert = async () => {
    const value = parseInt(inputValue);
    const index = parseInt(insertIndex);
    
    if (isNaN(value) || isNaN(index) || index < 0 || index > elements.length) {
      setMessage('Please enter valid value and index!');
      return;
    }

    setIsAnimating(true);
    setMessage(`Inserting ${value} at index ${index}...`);

    // Highlight elements that need to shift
    const updatedElements = elements.map((el, i) => ({
      ...el,
      isHighlighted: i >= index,
      isShifting: i >= index,
    }));
    setElements(updatedElements);

    await new Promise(resolve => setTimeout(resolve, 800));

    // Insert new element and shift others
    const newElement: ArrayElement = { 
      id: Date.now(), 
      value, 
      index,
      isHighlighted: true 
    };
    
    const newElements = [
      ...elements.slice(0, index),
      newElement,
      ...elements.slice(index).map(el => ({ ...el, index: el.index + 1 })),
    ];

    setElements(newElements.map((el, i) => ({ ...el, index: i, isShifting: false })));
    setMessage(`✓ Successfully inserted ${value} at index ${index}!`);
    
    await new Promise(resolve => setTimeout(resolve, 500));
    setElements(prev => prev.map(el => ({ ...el, isHighlighted: false })));
    
    setIsAnimating(false);
    setInputValue('');
    setInsertIndex('');
    onStepComplete?.();
  };

  const handleDelete = async (index: number) => {
    setIsAnimating(true);
    setMessage(`Deleting element at index ${index}...`);

    // Highlight element to delete
    setElements(prev => prev.map((el, i) => ({
      ...el,
      isHighlighted: i === index,
    })));

    await new Promise(resolve => setTimeout(resolve, 600));

    // Highlight elements that need to shift
    setElements(prev => prev.map((el, i) => ({
      ...el,
      isHighlighted: i >= index,
      isShifting: i > index,
    })));

    await new Promise(resolve => setTimeout(resolve, 600));

    // Remove element and shift others
    const newElements = elements
      .filter((_, i) => i !== index)
      .map((el, i) => ({ ...el, index: i, isHighlighted: false, isShifting: false }));

    setElements(newElements);
    setMessage(`✓ Successfully deleted element at index ${index}!`);
    
    setIsAnimating(false);
    onStepComplete?.();
  };

  const handleSearch = async () => {
    const value = parseInt(inputValue);
    if (isNaN(value)) {
      setMessage('Please enter a value to search!');
      return;
    }

    setIsAnimating(true);
    setMessage(`Searching for ${value}...`);

    for (let i = 0; i < elements.length; i++) {
      // Highlight current element being checked
      setElements(prev => prev.map((el, idx) => ({
        ...el,
        isHighlighted: idx === i,
      })));

      await new Promise(resolve => setTimeout(resolve, 500));

      if (elements[i].value === value) {
        setMessage(`✓ Found ${value} at index ${i}!`);
        setIsAnimating(false);
        onStepComplete?.();
        return;
      }
    }

    setMessage(`✗ ${value} not found in the array.`);
    setElements(prev => prev.map(el => ({ ...el, isHighlighted: false })));
    setIsAnimating(false);
    onStepComplete?.();
  };

  const currentStep = teachingSteps[teachingStep];

  return (
    <div className="space-y-6">
      {/* Teaching Mode Panel */}
      {showTeaching && currentStep && (
        <div className="bg-gradient-to-r from-pink-50 to-purple-50 dark:from-pink-900/20 dark:to-purple-900/20 rounded-2xl p-6 border-2 border-pink-200 dark:border-pink-800">
          <div className="flex items-start gap-4">
            <div className="flex-1">
              <h3 className="text-lg font-bold text-pink-700 dark:text-pink-400 mb-2">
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
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-pink-200 dark:border-pink-800">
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

      {/* Array Display */}
      <div className="bg-slate-50 dark:bg-slate-900 rounded-2xl p-6 overflow-x-auto">
        <div className="flex items-end justify-center min-h-[180px] gap-1">
          <AnimatePresence mode="popLayout">
            {elements.map((element, i) => (
              <motion.div
                key={element.id}
                layout
                initial={{ opacity: 0, scale: 0, y: -50 }}
                animate={{ 
                  opacity: 1, 
                  scale: 1, 
                  y: 0,
                  x: element.isShifting ? [0, 10, 0] : 0,
                }}
                exit={{ opacity: 0, scale: 0, y: 50 }}
                transition={{ 
                  type: 'spring',
                  stiffness: 300,
                  damping: 25,
                }}
                className="flex flex-col items-center"
              >
                {/* Index label */}
                <span className="text-xs text-slate-400 mb-1 font-mono">[{i}]</span>
                
                {/* Array element */}
                <motion.div
                  animate={{
                    scale: element.isHighlighted ? [1, 1.1, 1] : 1,
                    boxShadow: element.isHighlighted 
                      ? '0 0 30px rgba(255, 105, 180, 0.6)'
                      : '0 4px 15px rgba(0, 0, 0, 0.1)',
                  }}
                  className={`
                    w-16 h-16 rounded-xl flex items-center justify-center
                    text-xl font-bold text-white
                    bg-gradient-to-br from-pink-400 to-purple-500
                    relative
                  `}
                >
                  {element.value}
                  
                  {/* Delete button */}
                  {!isAnimating && mode !== 'teaching' && (
                    <motion.button
                      initial={{ opacity: 0 }}
                      whileHover={{ opacity: 1, scale: 1.1 }}
                      onClick={() => handleDelete(i)}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white text-xs"
                    >
                      <Trash2 className="w-3 h-3" />
                    </motion.button>
                  )}
                </motion.div>

                {/* Memory address visualization */}
                <div className="mt-2 text-[10px] text-slate-400 font-mono">
                  0x{((element.index + 1000) * 4).toString(16).toUpperCase()}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Memory visualization line */}
        <div className="mt-4 flex items-center justify-center gap-2 text-sm text-slate-500">
          <div className="w-3 h-3 rounded bg-gradient-to-r from-pink-400 to-purple-500" />
          <span>Contiguous Memory</span>
          <span className="mx-2">|</span>
          <span>Size: {elements.length}</span>
          <span className="mx-2">|</span>
          <span>Capacity: {Math.max(8, elements.length * 2)}</span>
        </div>
      </div>

      {/* Controls */}
      {mode !== 'teaching' && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 space-y-4">
          <div className="flex flex-wrap gap-3 items-end">
            <div className="flex-1 min-w-[120px]">
              <label className="text-xs text-slate-500 mb-1 block">Value</label>
              <Input
                type="number"
                placeholder="Enter value"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={isAnimating}
                className="w-full"
              />
            </div>
            <div className="flex-1 min-w-[120px]">
              <label className="text-xs text-slate-500 mb-1 block">Index (for insert)</label>
              <Input
                type="number"
                placeholder="Index"
                value={insertIndex}
                onChange={(e) => setInsertIndex(e.target.value)}
                disabled={isAnimating}
                className="w-full"
              />
            </div>
            <Button
              onClick={handleInsert}
              disabled={isAnimating || !inputValue || !insertIndex}
              className="bg-gradient-to-r from-pink-500 to-purple-500"
            >
              <Plus className="w-4 h-4 mr-1" />
              Insert
            </Button>
            <Button
              onClick={handleSearch}
              disabled={isAnimating || !inputValue}
              variant="outline"
            >
              <Search className="w-4 h-4 mr-1" />
              Search
            </Button>
            <Button
              onClick={resetArray}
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
              : message.includes('✗')
              ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
              : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
            }
          `}
        >
          {message}
        </motion.div>
      )}

      {/* Complexity info */}
      <div className="grid grid-cols-3 gap-3 text-center text-sm">
        <div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-3">
          <div className="text-slate-500 text-xs mb-1">Access</div>
          <div className="font-bold text-green-600">O(1)</div>
        </div>
        <div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-3">
          <div className="text-slate-500 text-xs mb-1">Search</div>
          <div className="font-bold text-yellow-600">O(n)</div>
        </div>
        <div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-3">
          <div className="text-slate-500 text-xs mb-1">Insert/Delete</div>
          <div className="font-bold text-red-600">O(n)</div>
        </div>
      </div>
    </div>
  );
}

export default ArrayVisualization;
