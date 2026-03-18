import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Trash2, Search, RotateCcw, ChevronRight, ChevronLeft } from 'lucide-react';
import { AikoSpeechBubble } from '@/components/aiko';

interface ListNode {
  id: number;
  value: string;
  next: number | null;
}

interface LinkedListVisualizationProps {
  mode?: 'teaching' | 'guided' | 'practice';
  onStepComplete?: () => void;
}

// Comprehensive teaching content for Linked Lists
const teachingSteps = [
  {
    title: "What is a Linked List?",
    aikoText: "A linked list is like a treasure hunt! Each node contains data and a clue (pointer) to the next node. No need for contiguous memory!",
    subtext: "Unlike arrays, linked list nodes can be scattered anywhere in memory. They're connected by pointers, not physical proximity.",
  },
  {
    title: "Node Structure",
    aikoText: "Each node has two parts: DATA (what we want to store) and NEXT (pointer to the next node). The last node points to NULL!",
    subtext: "Singly Linked List: One pointer per node. Doubly Linked List: Two pointers (next AND previous).",
  },
  {
    title: "Head Pointer - The Starting Point",
    aikoText: "The HEAD pointer stores the address of the first node. Lose the head, lose the list! Always keep track of it.",
    subtext: "Without the head pointer, we can't access any nodes. It's the entry point to the entire linked list.",
  },
  {
    title: "Insertion at Head - O(1)",
    aikoText: "Inserting at the beginning is super fast! Just create a new node, point it to the current head, and update head. No shifting needed!",
    subtext: "Time: O(1). This is where linked lists beat arrays! No elements need to move.",
  },
  {
    title: "Insertion at Tail - O(n) without tail pointer",
    aikoText: "Without a tail pointer, we must traverse the entire list to find the end. That's O(n)! With a tail pointer, it becomes O(1).",
    subtext: "Pro tip: Maintain a tail pointer if you frequently add to the end!",
  },
  {
    title: "Deletion - O(n) to find, O(1) to delete",
    aikoText: "To delete, we must first FIND the node (O(n)), then update the previous node's pointer to skip it. The actual deletion is O(1)!",
    subtext: "We need the previous node's pointer to 'reconnect' the list after deletion.",
  },
  {
    title: "Searching - O(n) Linear Search",
    aikoText: "Unlike arrays, we can't jump to any position. We must follow pointers from head, checking each node one by one.",
    subtext: "No random access! This is the trade-off for flexible insertion/deletion.",
  },
  {
    title: "Linked List vs Array",
    aikoText: "Arrays: Fast access O(1), slow insert/delete O(n), fixed size. Linked Lists: Slow access O(n), fast insert/delete O(1), dynamic size!",
    subtext: "Choose arrays for frequent lookups. Choose linked lists for frequent insertions/deletions.",
  },
  {
    title: "Memory Considerations",
    aikoText: "Linked lists use EXTRA memory for pointers. Each node needs 4-8 extra bytes for the next pointer. But no wasted space like array resizing!",
    subtext: "Trade-off: Memory overhead vs. flexibility. Arrays may waste space on unused capacity.",
  },
  {
    title: "Common Pitfalls",
    aikoText: "Watch out for: Dangling pointers, memory leaks (not freeing deleted nodes), losing the head pointer, and infinite loops in circular lists!",
    subtext: "Always set next pointer to NULL when deleting, and be careful with circular linked lists!",
  },
  {
    title: "Types of Linked Lists",
    aikoText: "Singly: One direction. Doubly: Both directions. Circular: Last points to first. Choose based on your traversal needs!",
    subtext: "Doubly linked lists use more memory but allow backward traversal. Circular lists are great for round-robin scheduling.",
  },
];

export function LinkedListVisualization({ mode = 'practice', onStepComplete }: LinkedListVisualizationProps) {
  const [nodes, setNodes] = useState<ListNode[]>([
    { id: 1, value: 'A', next: 2 },
    { id: 2, value: 'B', next: 3 },
    { id: 3, value: 'C', next: null },
  ]);
  const [inputValue, setInputValue] = useState('');
  const [insertAfter, setInsertAfter] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);
  const [message, setMessage] = useState('');
  const [highlightedNode, setHighlightedNode] = useState<number | null>(null);
  const [animatingPointer, setAnimatingPointer] = useState(false);
  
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

  const findNode = (value: string): ListNode | undefined => {
    return nodes.find(n => n.value === value);
  };

  const insertNode = async () => {
    if (!inputValue.trim()) {
      setMessage('Please enter a value!');
      return;
    }

    setIsAnimating(true);
    setMessage(`Creating new node with value "${inputValue}"...`);

    await new Promise(resolve => setTimeout(resolve, 500));

    const newNode: ListNode = {
      id: Date.now(),
      value: inputValue.trim(),
      next: null,
    };

    if (!insertAfter) {
      // Insert at beginning
      newNode.next = nodes[0]?.id || null;
      setNodes([newNode, ...nodes]);
    } else {
      const targetNode = findNode(insertAfter);
      if (!targetNode) {
        setMessage(`Node "${insertAfter}" not found!`);
        setIsAnimating(false);
        return;
      }

      setHighlightedNode(targetNode.id);
      setAnimatingPointer(true);
      setMessage(`Updating pointers...`);

      await new Promise(resolve => setTimeout(resolve, 600));

      newNode.next = targetNode.next;
      
      setNodes(prev => prev.map(n => 
        n.id === targetNode.id ? { ...n, next: newNode.id } : n
      ));
      
      setNodes(prev => {
        const insertIndex = prev.findIndex(n => n.id === targetNode.id) + 1;
        const newNodes = [...prev];
        newNodes.splice(insertIndex, 0, newNode);
        return newNodes;
      });

      setAnimatingPointer(false);
    }

    setMessage(`✓ Successfully inserted "${inputValue}"!`);
    setInputValue('');
    setInsertAfter('');
    setHighlightedNode(null);
    
    setIsAnimating(false);
    onStepComplete?.();
  };

  const deleteNode = async (id: number) => {
    setIsAnimating(true);
    const nodeToDelete = nodes.find(n => n.id === id);
    if (!nodeToDelete) return;

    setMessage(`Deleting node "${nodeToDelete.value}"...`);
    setHighlightedNode(id);

    await new Promise(resolve => setTimeout(resolve, 500));

    // Find the node that points to this one
    const prevNode = nodes.find(n => n.next === id);
    
    if (prevNode) {
      setAnimatingPointer(true);
      setMessage(`Updating previous node's pointer...`);
      await new Promise(resolve => setTimeout(resolve, 600));
      
      setNodes(prev => prev.map(n => 
        n.id === prevNode.id ? { ...n, next: nodeToDelete.next } : n
      ));
    }

    setNodes(prev => prev.filter(n => n.id !== id));
    setMessage(`✓ Successfully deleted "${nodeToDelete.value}"!`);
    
    setHighlightedNode(null);
    setAnimatingPointer(false);
    setIsAnimating(false);
    onStepComplete?.();
  };

  const searchNode = async () => {
    if (!inputValue.trim()) {
      setMessage('Please enter a value to search!');
      return;
    }

    setIsAnimating(true);
    setMessage(`Searching for "${inputValue}"...`);

    for (const node of nodes) {
      setHighlightedNode(node.id);
      await new Promise(resolve => setTimeout(resolve, 400));

      if (node.value === inputValue.trim()) {
        setMessage(`✓ Found "${inputValue}"!`);
        setIsAnimating(false);
        onStepComplete?.();
        return;
      }
    }

    setMessage(`✗ "${inputValue}" not found.`);
    setHighlightedNode(null);
    setIsAnimating(false);
    onStepComplete?.();
  };

  const reset = () => {
    setNodes([
      { id: 1, value: 'A', next: 2 },
      { id: 2, value: 'B', next: 3 },
      { id: 3, value: 'C', next: null },
    ]);
    setMessage('');
    setHighlightedNode(null);
    setInputValue('');
    setInsertAfter('');
  };

  const currentStep = teachingSteps[teachingStep];

  return (
    <div className="space-y-6">
      {/* Teaching Mode Panel */}
      {showTeaching && currentStep && (
        <div className="bg-gradient-to-r from-purple-50 to-violet-50 dark:from-purple-900/20 dark:to-violet-900/20 rounded-2xl p-6 border-2 border-purple-200 dark:border-purple-800">
          <div className="flex items-start gap-4">
            <div className="flex-1">
              <h3 className="text-lg font-bold text-purple-700 dark:text-purple-400 mb-2">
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
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-purple-200 dark:border-purple-800">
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

      {/* Linked List Visualization */}
      <div className="bg-slate-50 dark:bg-slate-900 rounded-2xl p-6 overflow-x-auto">
        {/* Head pointer */}
        <div className="flex items-center gap-4 mb-4">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-pink-500">HEAD</span>
            <ChevronRight className="w-4 h-4 text-pink-500" />
          </div>
        </div>

        {/* Nodes */}
        <div className="flex items-center gap-2 min-w-max">
          <AnimatePresence mode="popLayout">
            {nodes.map((node) => (
              <motion.div
                key={node.id}
                layout
                initial={{ opacity: 0, scale: 0.5, x: -30 }}
                animate={{ 
                  opacity: 1, 
                  scale: 1, 
                  x: 0,
                }}
                exit={{ 
                  opacity: 0, 
                  scale: 0.5, 
                  x: 30,
                }}
                transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                className="flex items-center gap-2"
              >
                {/* Node box */}
                <motion.div
                  animate={{
                    boxShadow: highlightedNode === node.id 
                      ? '0 0 30px rgba(255, 105, 180, 0.6)'
                      : '0 4px 15px rgba(0, 0, 0, 0.1)',
                    scale: highlightedNode === node.id ? 1.05 : 1,
                  }}
                  className="relative"
                >
                  <div className="flex rounded-xl overflow-hidden">
                    {/* Data section */}
                    <div className="w-14 h-14 bg-gradient-to-br from-pink-400 to-purple-500 flex items-center justify-center text-white font-bold text-lg">
                      {node.value}
                    </div>
                    {/* Pointer section */}
                    <div className="w-10 h-14 bg-gradient-to-br from-purple-400 to-indigo-500 flex items-center justify-center relative">
                      {node.next ? (
                        <motion.div
                          animate={{
                            opacity: animatingPointer && highlightedNode === node.id ? [1, 0.5, 1] : 1,
                          }}
                          transition={{ duration: 0.5, repeat: animatingPointer ? Infinity : 0 }}
                        >
                          <ChevronRight className="w-5 h-5 text-white" />
                        </motion.div>
                      ) : (
                        <span className="text-white text-xs">NULL</span>
                      )}
                    </div>
                  </div>

                  {/* Memory address */}
                  <div className="absolute -bottom-5 left-0 right-0 text-center">
                    <span className="text-[10px] text-slate-400 font-mono">
                      0x{node.id.toString(16).slice(-4).toUpperCase()}
                    </span>
                  </div>

                  {/* Delete button */}
                  {!isAnimating && mode !== 'teaching' && (
                    <motion.button
                      initial={{ opacity: 0 }}
                      whileHover={{ opacity: 1, scale: 1.1 }}
                      onClick={() => deleteNode(node.id)}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white"
                    >
                      <Trash2 className="w-3 h-3" />
                    </motion.button>
                  )}
                </motion.div>

                {/* Arrow to next node */}
                {node.next && (
                  <motion.div
                    initial={{ opacity: 0, scaleX: 0 }}
                    animate={{ opacity: 1, scaleX: 1 }}
                    className="w-8 h-0.5 bg-gradient-to-r from-indigo-500 to-pink-400 relative"
                  >
                    <div className="absolute right-0 -top-1 w-0 h-0 border-t-4 border-b-4 border-l-8 border-transparent border-l-pink-400" />
                  </motion.div>
                )}
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Null terminator */}
          {nodes.length > 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="w-10 h-10 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg flex items-center justify-center"
            >
              <span className="text-xs text-slate-400">∅</span>
            </motion.div>
          )}
        </div>

        {/* Empty state */}
        {nodes.length === 0 && (
          <div className="text-center py-8">
            <span className="text-slate-400">Empty Linked List</span>
          </div>
        )}
      </div>

      {/* Controls */}
      {mode !== 'teaching' && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 space-y-4">
          <div className="flex flex-wrap gap-3 items-end justify-center">
            <div className="flex gap-2">
              <Input
                placeholder="Value"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                disabled={isAnimating}
                className="w-24"
                maxLength={6}
              />
              <Input
                placeholder="After (optional)"
                value={insertAfter}
                onChange={(e) => setInsertAfter(e.target.value)}
                disabled={isAnimating}
                className="w-28"
                maxLength={6}
              />
              <Button
                onClick={insertNode}
                disabled={isAnimating || !inputValue}
                className="bg-gradient-to-r from-pink-500 to-purple-500"
              >
                <Plus className="w-4 h-4 mr-1" />
                Insert
              </Button>
            </div>
            
            <Button
              onClick={searchNode}
              disabled={isAnimating || !inputValue}
              variant="outline"
            >
              <Search className="w-4 h-4 mr-1" />
              Search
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
              : message.includes('✗') || message.includes('not found')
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
          <div className="text-slate-500 text-xs mb-1">Insert (known)</div>
          <div className="font-bold text-green-600">O(1)</div>
        </div>
        <div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-3">
          <div className="text-slate-500 text-xs mb-1">Search/Delete</div>
          <div className="font-bold text-yellow-600">O(n)</div>
        </div>
        <div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-3">
          <div className="text-slate-500 text-xs mb-1">Insert (search)</div>
          <div className="font-bold text-yellow-600">O(n)</div>
        </div>
      </div>
    </div>
  );
}

export default LinkedListVisualization;
