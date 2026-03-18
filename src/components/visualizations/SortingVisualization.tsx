import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Play, Pause, RotateCcw, Shuffle, ChevronRight, ChevronLeft } from 'lucide-react';
import { AikoSpeechBubble } from '@/components/aiko';

type SortAlgorithm = 'bubble' | 'insertion' | 'selection' | 'merge' | 'quick';

interface SortElement {
  value: number;
  id: number;
  isComparing?: boolean;
  isSwapping?: boolean;
  isSorted?: boolean;
}

interface SortingVisualizationProps {
  mode?: 'teaching' | 'guided' | 'practice';
  algorithm?: SortAlgorithm;
  onStepComplete?: () => void;
}

// Comprehensive teaching content for Sorting
const teachingSteps = [
  {
    title: "Why Sorting Matters",
    aikoText: "Sorting is fundamental! It makes searching faster (binary search), helps find duplicates, and organizes data for humans to read.",
    subtext: "Almost every application uses sorting: contact lists, search results, e-commerce filters, and more!",
  },
  {
    title: "Bubble Sort - The Simple One",
    aikoText: "Bubble Sort repeatedly compares adjacent elements and swaps if out of order. Like bubbles rising to the surface!",
    subtext: "Time: O(n²) worst/average, O(n) best (already sorted). Space: O(1). Simple but slow for large datasets.",
  },
  {
    title: "Insertion Sort - Great for Small/Nearly Sorted Data",
    aikoText: "Insertion Sort builds the sorted array one element at a time. Like sorting playing cards in your hand!",
    subtext: "Time: O(n²) worst, O(n) best. Excellent for small arrays or nearly sorted data. Stable sort!",
  },
  {
    title: "Selection Sort - Always O(n²)",
    aikoText: "Selection Sort finds the minimum element and puts it at the beginning. Repeats for remaining elements.",
    subtext: "Time: Always O(n²). Does fewer swaps than bubble sort but still slow. Not stable by default.",
  },
  {
    title: "Merge Sort - Divide and Conquer!",
    aikoText: "Merge Sort divides the array in half, recursively sorts each half, then merges them. Guaranteed O(n log n)!",
    subtext: "Time: Always O(n log n). Space: O(n) for merging. Stable and predictable - great for large datasets.",
  },
  {
    title: "Quick Sort - Fastest in Practice",
    aikoText: "Quick Sort picks a 'pivot', partitions elements around it, then recursively sorts partitions. Very fast!",
    subtext: "Time: O(n log n) average, O(n²) worst (rare with good pivot). Space: O(log n). Unstable but super fast!",
  },
  {
    title: "Stable vs Unstable Sorts",
    aikoText: "Stable sorts preserve the order of equal elements. Important when sorting by multiple criteria!",
    subtext: "Stable: Bubble, Insertion, Merge. Unstable: Quick, Selection. Use stable sorts for multi-key sorting.",
  },
  {
    title: "Comparison Summary",
    aikoText: "Small data: Insertion Sort. Guaranteed performance: Merge Sort. General purpose: Quick Sort. Simple teaching: Bubble Sort.",
    subtext: "Most languages use hybrid approaches: Quick Sort for large arrays, Insertion for small subarrays.",
  },
  {
    title: "Common Mistakes",
    aikoText: "Don't use Bubble Sort in production! Don't forget about worst-case scenarios. Consider stability requirements!",
    subtext: "Always analyze your data characteristics: size, nearly sorted, memory constraints, stability needs.",
  },
];

export function SortingVisualization({ 
  mode = 'practice', 
  algorithm = 'bubble',
  onStepComplete 
}: SortingVisualizationProps) {
  const generateArray = () => {
    return Array.from({ length: 10 }, (_, i) => ({
      value: Math.floor(Math.random() * 90) + 10,
      id: i,
      isComparing: false,
      isSwapping: false,
      isSorted: false,
    }));
  };

  const [elements, setElements] = useState<SortElement[]>(generateArray());
  const [isSorting, setIsSorting] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentAlgorithm, setCurrentAlgorithm] = useState<SortAlgorithm>(algorithm);
  const [message, setMessage] = useState('');
  const [comparisons, setComparisons] = useState(0);
  const [swaps, setSwaps] = useState(0);
  
  // Teaching mode state
  const [teachingStep, setTeachingStep] = useState(0);
  const [showTeaching, setShowTeaching] = useState(mode === 'teaching');

  useEffect(() => {
    setShowTeaching(mode === 'teaching');
    if (mode === 'teaching') {
      setTeachingStep(0);
    }
  }, [mode]);

  const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  const reset = () => {
    setElements(generateArray());
    setIsSorting(false);
    setIsPaused(false);
    setMessage('');
    setComparisons(0);
    setSwaps(0);
  };

  const shuffle = () => {
    setElements(generateArray());
    setMessage('Array shuffled!');
    setComparisons(0);
    setSwaps(0);
  };

  const updateElements = (newElements: SortElement[]) => {
    setElements([...newElements]);
  };

  // Bubble Sort
  const bubbleSort = async () => {
    const arr = [...elements];
    const n = arr.length;

    for (let i = 0; i < n - 1; i++) {
      for (let j = 0; j < n - i - 1; j++) {
        if (isPaused) await new Promise(resolve => {
          const check = setInterval(() => {
            if (!isPaused) {
              clearInterval(check);
              resolve(null);
            }
          }, 100);
        });

        // Highlight comparison
        arr[j].isComparing = true;
        arr[j + 1].isComparing = true;
        updateElements(arr);
        setComparisons(prev => prev + 1);
        setMessage(`Comparing ${arr[j].value} and ${arr[j + 1].value}`);
        await delay(400);

        if (arr[j].value > arr[j + 1].value) {
          // Swap
          arr[j].isSwapping = true;
          arr[j + 1].isSwapping = true;
          setMessage(`Swapping ${arr[j].value} and ${arr[j + 1].value}`);
          updateElements(arr);
          await delay(300);

          const temp = arr[j];
          arr[j] = arr[j + 1];
          arr[j + 1] = temp;
          setSwaps(prev => prev + 1);
        }

        arr[j].isComparing = false;
        arr[j].isSwapping = false;
        arr[j + 1].isComparing = false;
        arr[j + 1].isSwapping = false;
        updateElements(arr);
      }
      arr[n - i - 1].isSorted = true;
      updateElements(arr);
    }
    arr[0].isSorted = true;
    updateElements(arr);
  };

  // Insertion Sort
  const insertionSort = async () => {
    const arr = [...elements];
    const n = arr.length;

    arr[0].isSorted = true;
    updateElements(arr);

    for (let i = 1; i < n; i++) {
      const key = arr[i];
      let j = i - 1;

      key.isComparing = true;
      updateElements(arr);
      setMessage(`Inserting ${key.value} into sorted portion`);
      await delay(500);

      while (j >= 0 && arr[j].value > key.value) {
        setComparisons(prev => prev + 1);
        arr[j].isComparing = true;
        updateElements(arr);
        await delay(300);

        arr[j + 1] = arr[j];
        arr[j + 1].isSwapping = true;
        setSwaps(prev => prev + 1);
        updateElements(arr);
        await delay(300);

        arr[j + 1].isSwapping = false;
        arr[j].isComparing = false;
        j--;
      }

      arr[j + 1] = key;
      key.isComparing = false;
      
      // Mark sorted portion
      for (let k = 0; k <= i; k++) {
        arr[k].isSorted = true;
      }
      updateElements(arr);
    }
  };

  // Selection Sort
  const selectionSort = async () => {
    const arr = [...elements];
    const n = arr.length;

    for (let i = 0; i < n - 1; i++) {
      let minIdx = i;
      arr[minIdx].isComparing = true;
      updateElements(arr);
      setMessage(`Finding minimum from index ${i}`);
      await delay(400);

      for (let j = i + 1; j < n; j++) {
        arr[j].isComparing = true;
        setComparisons(prev => prev + 1);
        updateElements(arr);
        await delay(300);

        if (arr[j].value < arr[minIdx].value) {
          arr[minIdx].isComparing = false;
          minIdx = j;
          arr[minIdx].isComparing = true;
          setMessage(`New minimum found: ${arr[minIdx].value}`);
          updateElements(arr);
        } else {
          arr[j].isComparing = false;
        }
        updateElements(arr);
      }

      if (minIdx !== i) {
        setMessage(`Swapping ${arr[i].value} with minimum ${arr[minIdx].value}`);
        arr[i].isSwapping = true;
        arr[minIdx].isSwapping = true;
        updateElements(arr);
        await delay(400);

        const temp = arr[i];
        arr[i] = arr[minIdx];
        arr[minIdx] = temp;
        setSwaps(prev => prev + 1);
      }

      arr[i].isComparing = false;
      arr[minIdx].isComparing = false;
      arr[i].isSwapping = false;
      arr[minIdx].isSwapping = false;
      arr[i].isSorted = true;
      updateElements(arr);
    }
    arr[n - 1].isSorted = true;
    updateElements(arr);
  };

  const startSort = async () => {
    setIsSorting(true);
    setMessage('Sorting started...');

    switch (currentAlgorithm) {
      case 'bubble':
        await bubbleSort();
        break;
      case 'insertion':
        await insertionSort();
        break;
      case 'selection':
        await selectionSort();
        break;
      default:
        await bubbleSort();
    }

    setMessage('✓ Sorting complete!');
    setIsSorting(false);
    onStepComplete?.();
  };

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

  const algorithmInfo = {
    bubble: { name: 'Bubble Sort', timeComplexity: 'O(n²)', spaceComplexity: 'O(1)' },
    insertion: { name: 'Insertion Sort', timeComplexity: 'O(n²)', spaceComplexity: 'O(1)' },
    selection: { name: 'Selection Sort', timeComplexity: 'O(n²)', spaceComplexity: 'O(1)' },
    merge: { name: 'Merge Sort', timeComplexity: 'O(n log n)', spaceComplexity: 'O(n)' },
    quick: { name: 'Quick Sort', timeComplexity: 'O(n log n)', spaceComplexity: 'O(log n)' },
  };

  const currentStep = teachingSteps[teachingStep];

  return (
    <div className="space-y-6">
      {/* Teaching Mode Panel */}
      {showTeaching && currentStep && (
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-2xl p-6 border-2 border-amber-200 dark:border-amber-800">
          <div className="flex items-start gap-4">
            <div className="flex-1">
              <h3 className="text-lg font-bold text-amber-700 dark:text-amber-400 mb-2">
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
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-amber-200 dark:border-amber-800">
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

      {/* Algorithm selector */}
      <div className="flex flex-wrap gap-2 justify-center">
        {(Object.keys(algorithmInfo) as SortAlgorithm[]).map((algo) => (
          <button
            key={algo}
            onClick={() => !isSorting && setCurrentAlgorithm(algo)}
            disabled={isSorting}
            className={`
              px-3 py-1.5 rounded-lg text-sm font-medium transition-all
              ${currentAlgorithm === algo
                ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
              }
              ${isSorting ? 'opacity-50 cursor-not-allowed' : ''}
            `}
          >
            {algorithmInfo[algo].name}
          </button>
        ))}
      </div>

      {/* Array Visualization */}
      <div className="bg-slate-50 dark:bg-slate-900 rounded-2xl p-6">
        <div className="flex items-end justify-center gap-1 h-48">
          {elements.map((element) => (
            <motion.div
              key={element.id}
              layout
              initial={{ height: 0 }}
              animate={{ 
                height: `${element.value * 1.5}%`,
              }}
              transition={{ type: 'spring', stiffness: 300, damping: 25 }}
              className={`
                w-8 rounded-t-lg flex items-end justify-center pb-2
                text-xs font-bold text-white
                ${element.isSorted 
                  ? 'bg-gradient-to-t from-green-500 to-emerald-400' 
                  : element.isSwapping
                  ? 'bg-gradient-to-t from-amber-500 to-orange-400'
                  : element.isComparing
                  ? 'bg-gradient-to-t from-pink-500 to-purple-500'
                  : 'bg-gradient-to-t from-blue-400 to-cyan-400'
                }
              `}
              style={{
                boxShadow: element.isComparing 
                  ? '0 0 20px rgba(255, 105, 180, 0.6)'
                  : element.isSwapping
                  ? '0 0 20px rgba(251, 191, 36, 0.6)'
                  : 'none',
              }}
            >
              {element.value}
            </motion.div>
          ))}
        </div>
      </div>

      {/* Stats */}
      <div className="flex justify-center gap-6 text-sm">
        <div className="text-center">
          <div className="text-slate-500 text-xs">Comparisons</div>
          <div className="font-bold text-pink-600 text-lg">{comparisons}</div>
        </div>
        <div className="text-center">
          <div className="text-slate-500 text-xs">Swaps</div>
          <div className="font-bold text-purple-600 text-lg">{swaps}</div>
        </div>
        <div className="text-center">
          <div className="text-slate-500 text-xs">Time</div>
          <div className="font-bold text-blue-600 text-lg">{algorithmInfo[currentAlgorithm].timeComplexity}</div>
        </div>
      </div>

      {/* Controls */}
      {mode !== 'teaching' && (
        <div className="flex flex-wrap gap-3 justify-center">
          <Button
            onClick={startSort}
            disabled={isSorting}
            className="bg-gradient-to-r from-green-500 to-emerald-500"
          >
            <Play className="w-4 h-4 mr-1" />
            {isSorting ? 'Sorting...' : 'Start Sort'}
          </Button>
          
          <Button
            onClick={() => setIsPaused(!isPaused)}
            disabled={!isSorting}
            variant="outline"
          >
            <Pause className="w-4 h-4 mr-1" />
            {isPaused ? 'Resume' : 'Pause'}
          </Button>
          
          <Button
            onClick={shuffle}
            disabled={isSorting}
            variant="outline"
          >
            <Shuffle className="w-4 h-4 mr-1" />
            Shuffle
          </Button>
          
          <Button
            onClick={reset}
            disabled={isSorting}
            variant="ghost"
          >
            <RotateCcw className="w-4 h-4 mr-1" />
            Reset
          </Button>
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
              : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
            }
          `}
        >
          {message}
        </motion.div>
      )}

      {/* Algorithm info */}
      <div className="grid grid-cols-2 gap-3 text-center text-sm">
        <div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-3">
          <div className="text-slate-500 text-xs mb-1">Time Complexity</div>
          <div className="font-bold text-pink-600">{algorithmInfo[currentAlgorithm].timeComplexity}</div>
        </div>
        <div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-3">
          <div className="text-slate-500 text-xs mb-1">Space Complexity</div>
          <div className="font-bold text-purple-600">{algorithmInfo[currentAlgorithm].spaceComplexity}</div>
        </div>
      </div>
    </div>
  );
}

export default SortingVisualization;
