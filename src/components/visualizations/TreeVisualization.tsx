import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, RotateCcw, Play, ChevronRight, ChevronLeft } from 'lucide-react';
import { AikoSpeechBubble } from '@/components/aiko';

interface TreeNode {
  id: number;
  value: number;
  x: number;
  y: number;
  left?: number;
  right?: number;
  parent?: number;
  isHighlighted?: boolean;
  isVisiting?: boolean;
}

interface TreeVisualizationProps {
  mode?: 'teaching' | 'guided' | 'practice';
  onStepComplete?: () => void;
}

// Comprehensive teaching content for Trees
const teachingSteps = [
  {
    title: "What is a Tree?",
    aikoText: "A tree is a hierarchical structure with a root node and children nodes. Like a family tree or folder structure on your computer!",
    subtext: "Trees have no cycles - there's exactly one path between any two nodes. Perfect for representing hierarchical data.",
  },
  {
    title: "Binary Search Tree (BST) Properties",
    aikoText: "In a BST: Left child < Parent < Right child. This property makes searching super efficient - O(log n) on average!",
    subtext: "The left subtree contains only smaller values. The right subtree contains only larger values. This enables binary search.",
  },
  {
    title: "Tree Terminology",
    aikoText: "Root: Top node. Leaf: No children. Parent/Child: Connected nodes. Height: Longest path to leaf. Depth: Distance from root.",
    subtext: "Understanding terminology is crucial: Height of tree = max depth of any node. Balanced tree has minimal height.",
  },
  {
    title: "Search in BST - O(log n) Average",
    aikoText: "To search: Start at root. If target < node, go left. If target > node, go right. Repeat until found or reach null!",
    subtext: "Each comparison eliminates half the remaining nodes - just like binary search on a sorted array!",
  },
  {
    title: "Insertion in BST - O(log n) Average",
    aikoText: "To insert: Search for the value. When you reach null, that's where the new node goes! Maintain BST property.",
    subtext: "Always insert as a leaf node. The search path determines the insertion point.",
  },
  {
    title: "Tree Traversals - Four Ways to Visit",
    aikoText: "In-order: Left-Root-Right (gives sorted order!). Pre-order: Root-Left-Right. Post-order: Left-Right-Root. Level-order: By levels.",
    subtext: "In-order on BST = sorted output! Pre-order useful for copying trees. Post-order for deleting. Level-order for BFS.",
  },
  {
    title: "The Balancing Problem",
    aikoText: "Unbalanced BSTs degrade to O(n) operations! A skewed tree is basically a linked list. We need self-balancing trees!",
    subtext: "Worst case: Inserting sorted data into BST creates a linked list. Height = n, not log n.",
  },
  {
    title: "AVL Trees - Strictly Balanced",
    aikoText: "AVL trees ensure the height difference between subtrees is at most 1. Rotations maintain balance after insertions!",
    subtext: "Balance Factor = Height(Left) - Height(Right). Must be -1, 0, or 1. If not, we rotate to fix!",
  },
  {
    title: "Red-Black Trees - Loosely Balanced",
    aikoText: "Red-Black trees use color coding (red/black nodes) with rules to ensure approximate balance. Less strict than AVL but faster inserts!",
    subtext: "Used in Java's TreeMap, C++ STL map. Slightly less balanced than AVL but fewer rotations = better for frequent insertions.",
  },
  {
    title: "Tree vs Linked List vs Array",
    aikoText: "Arrays: O(1) access, O(n) insert. Linked Lists: O(n) access, O(1) insert. BST: O(log n) for both (if balanced)!",
    subtext: "Trees offer the best of both worlds for many operations - when they're balanced!",
  },
  {
    title: "Common Applications",
    aikoText: "File systems, HTML DOM, Database indexes, Expression parsing, Auto-complete, Game decision trees - trees are everywhere!",
    subtext: "Any hierarchical data: Organizations, Categories, XML/JSON parsing, Routing tables.",
  },
  {
    title: "Common Pitfalls",
    aikoText: "Forgetting to handle empty trees, not checking for balance, assuming O(log n) without verifying balance, memory leaks in deletion!",
    subtext: "Always check if tree is empty. Consider using self-balancing trees. Handle all cases in deletion (0, 1, or 2 children).",
  },
];

export function TreeVisualization({ mode = 'practice', onStepComplete }: TreeVisualizationProps) {
  const [nodes, setNodes] = useState<Map<number, TreeNode>>(new Map([
    [1, { id: 1, value: 50, x: 200, y: 30, left: 2, right: 3 }],
    [2, { id: 2, value: 30, x: 100, y: 100, parent: 1, left: 4, right: 5 }],
    [3, { id: 3, value: 70, x: 300, y: 100, parent: 1 }],
    [4, { id: 4, value: 20, x: 50, y: 170, parent: 2 }],
    [5, { id: 5, value: 40, x: 150, y: 170, parent: 2 }],
  ]));
  const [inputValue, setInputValue] = useState('');
  const [isAnimating, setIsAnimating] = useState(false);
  const [message, setMessage] = useState('');
  const [traversalOrder, setTraversalOrder] = useState<number[]>([]);
  const [traversalType, setTraversalType] = useState<'inorder' | 'preorder' | 'postorder' | 'levelorder'>('inorder');
  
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

  const resetTree = () => {
    setNodes(new Map([
      [1, { id: 1, value: 50, x: 200, y: 30, left: 2, right: 3 }],
      [2, { id: 2, value: 30, x: 100, y: 100, parent: 1, left: 4, right: 5 }],
      [3, { id: 3, value: 70, x: 300, y: 100, parent: 1 }],
      [4, { id: 4, value: 20, x: 50, y: 170, parent: 2 }],
      [5, { id: 5, value: 40, x: 150, y: 170, parent: 2 }],
    ]));
    setMessage('');
    setTraversalOrder([]);
    setInputValue('');
  };

  const insertNode = async () => {
    const value = parseInt(inputValue);
    if (isNaN(value)) {
      setMessage('Please enter a valid number!');
      return;
    }

    setIsAnimating(true);
    setMessage(`Inserting ${value}...`);

    const newId = Math.max(...nodes.keys()) + 1;
    let currentId = 1;
    let parentId: number | undefined;
    let isLeft = false;

    // Find insertion point
    while (currentId) {
      const current = nodes.get(currentId)!;
      parentId = currentId;
      
      setNodes(prev => {
        const next = new Map(prev);
        next.set(currentId, { ...current, isHighlighted: true });
        return next;
      });
      await delay(500);

      if (value < current.value) {
        isLeft = true;
        currentId = current.left!;
      } else {
        isLeft = false;
        currentId = current.right!;
      }
    }

    // Calculate position for new node
    const parent = nodes.get(parentId!)!;
    const newX = isLeft ? parent.x - 50 : parent.x + 50;
    const newY = parent.y + 70;

    const newNode: TreeNode = {
      id: newId,
      value,
      x: newX,
      y: newY,
      parent: parentId,
    };

    setNodes(prev => {
      const next = new Map(prev);
      next.set(newId, { ...newNode, isHighlighted: true });
      const p = next.get(parentId!)!;
      if (isLeft) p.left = newId;
      else p.right = newId;
      next.set(parentId!, { ...p, isHighlighted: false });
      return next;
    });

    await delay(300);
    
    setNodes(prev => {
      const next = new Map(prev);
      next.set(newId, { ...newNode, isHighlighted: false });
      return next;
    });

    setMessage(`✓ Successfully inserted ${value}!`);
    setInputValue('');
    setIsAnimating(false);
    onStepComplete?.();
  };

  const searchNode = async () => {
    const value = parseInt(inputValue);
    if (isNaN(value)) {
      setMessage('Please enter a value to search!');
      return;
    }

    setIsAnimating(true);
    setMessage(`Searching for ${value}...`);

    let currentId: number | undefined = 1;
    
    while (currentId) {
      const currentNode = nodes.get(currentId);
      if (!currentNode) break;
      
      setNodes(prev => {
        const next = new Map(prev);
        next.set(currentId!, { ...currentNode, isHighlighted: true });
        return next;
      });
      await delay(500);

      if (currentNode.value === value) {
        setMessage(`✓ Found ${value}!`);
        setIsAnimating(false);
        onStepComplete?.();
        return;
      }

      setNodes(prev => {
        const next = new Map(prev);
        next.set(currentId!, { ...currentNode, isHighlighted: false });
        return next;
      });

      if (value < currentNode.value) {
        currentId = currentNode.left;
      } else {
        currentId = currentNode.right;
      }
    }

    setMessage(`✗ ${value} not found in the tree.`);
    setIsAnimating(false);
    onStepComplete?.();
  };

  const performTraversal = async (type: typeof traversalType) => {
    setIsAnimating(true);
    setTraversalType(type);
    setTraversalOrder([]);
    const order: number[] = [];

    const visit = async (nodeId: number | undefined) => {
      if (!nodeId) return;
      
      const node = nodes.get(nodeId)!;
      
      if (type === 'preorder') {
        order.push(nodeId);
        setTraversalOrder([...order]);
        setNodes(prev => {
          const next = new Map(prev);
          next.set(nodeId, { ...node, isVisiting: true });
          return next;
        });
        setMessage(`Visiting ${node.value}`);
        await delay(600);
      }

      await visit(node.left);

      if (type === 'inorder') {
        order.push(nodeId);
        setTraversalOrder([...order]);
        setNodes(prev => {
          const next = new Map(prev);
          next.set(nodeId, { ...node, isVisiting: true });
          return next;
        });
        setMessage(`Visiting ${node.value}`);
        await delay(600);
      }

      await visit(node.right);

      if (type === 'postorder') {
        order.push(nodeId);
        setTraversalOrder([...order]);
        setNodes(prev => {
          const next = new Map(prev);
          next.set(nodeId, { ...node, isVisiting: true });
          return next;
        });
        setMessage(`Visiting ${node.value}`);
        await delay(600);
      }
    };

    if (type === 'levelorder') {
      const queue: number[] = [1];
      while (queue.length > 0) {
        const nodeId = queue.shift()!;
        const node = nodes.get(nodeId)!;
        
        order.push(nodeId);
        setTraversalOrder([...order]);
        setNodes(prev => {
          const next = new Map(prev);
          next.set(nodeId, { ...node, isVisiting: true });
          return next;
        });
        setMessage(`Visiting ${node.value}`);
        await delay(600);

        if (node.left) queue.push(node.left);
        if (node.right) queue.push(node.right);
      }
    } else {
      await visit(1);
    }

    setMessage(`✓ ${type} traversal complete!`);
    setIsAnimating(false);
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

  const renderConnections = () => {
    const connections: React.ReactElement[] = [];
    nodes.forEach((node, id) => {
      if (node.left) {
        const left = nodes.get(node.left)!;
        connections.push(
          <line
            key={`${id}-${node.left}`}
            x1={node.x}
            y1={node.y}
            x2={left.x}
            y2={left.y}
            stroke="#CBD5E1"
            strokeWidth="2"
          />
        );
      }
      if (node.right) {
        const right = nodes.get(node.right)!;
        connections.push(
          <line
            key={`${id}-${node.right}`}
            x1={node.x}
            y1={node.y}
            x2={right.x}
            y2={right.y}
            stroke="#CBD5E1"
            strokeWidth="2"
          />
        );
      }
    });
    return connections;
  };

  const currentStep = teachingSteps[teachingStep];

  return (
    <div className="space-y-6">
      {/* Teaching Mode Panel */}
      {showTeaching && currentStep && (
        <div className="bg-gradient-to-r from-emerald-50 to-green-50 dark:from-emerald-900/20 dark:to-green-900/20 rounded-2xl p-6 border-2 border-emerald-200 dark:border-emerald-800">
          <div className="flex items-start gap-4">
            <div className="flex-1">
              <h3 className="text-lg font-bold text-emerald-700 dark:text-emerald-400 mb-2">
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
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-emerald-200 dark:border-emerald-800">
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

      {/* Tree Visualization */}
      <div className="bg-slate-50 dark:bg-slate-900 rounded-2xl p-4 overflow-x-auto">
        <svg viewBox="0 0 400 250" className="w-full h-auto min-w-[400px]">
          {/* Connections */}
          {renderConnections()}
          
          {/* Nodes */}
          <AnimatePresence>
            {Array.from(nodes.values()).map((node) => (
              <motion.g key={node.id}>
                <motion.circle
                  cx={node.x}
                  cy={node.y}
                  r="22"
                  animate={{
                    fill: node.isVisiting 
                      ? '#10B981'
                      : node.isHighlighted
                      ? '#EC4899'
                      : 'url(#nodeGradient)',
                    filter: node.isHighlighted || node.isVisiting
                      ? 'drop-shadow(0 0 10px rgba(236, 72, 153, 0.8))'
                      : 'none',
                  }}
                  transition={{ duration: 0.3 }}
                />
                <text
                  x={node.x}
                  y={node.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="white"
                  fontSize="14"
                  fontWeight="bold"
                >
                  {node.value}
                </text>
              </motion.g>
            ))}
          </AnimatePresence>
          
          <defs>
            <linearGradient id="nodeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#EC4899" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Traversal Result */}
      {traversalOrder.length > 0 && (
        <div className="bg-slate-100 dark:bg-slate-800 rounded-xl p-4">
          <div className="text-sm text-slate-500 mb-2">
            {traversalType.charAt(0).toUpperCase() + traversalType.slice(1)} Traversal:
          </div>
          <div className="flex flex-wrap gap-2">
            {traversalOrder.map((nodeId, i) => {
              const node = nodes.get(nodeId);
              return (
                <motion.div
                  key={`${nodeId}-${i}`}
                  initial={{ opacity: 0, scale: 0 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white font-bold"
                >
                  {node?.value}
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* Controls */}
      {mode !== 'teaching' && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 space-y-4">
          {/* Insert/Search */}
          <div className="flex flex-wrap gap-3 items-end justify-center">
            <Input
              type="number"
              placeholder="Value"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              disabled={isAnimating}
              className="w-24"
            />
            <Button
              onClick={insertNode}
              disabled={isAnimating || !inputValue}
              className="bg-gradient-to-r from-pink-500 to-purple-500"
            >
              <Plus className="w-4 h-4 mr-1" />
              Insert
            </Button>
            <Button
              onClick={searchNode}
              disabled={isAnimating || !inputValue}
              variant="outline"
            >
              <Search className="w-4 h-4 mr-1" />
              Search
            </Button>
            <Button
              onClick={resetTree}
              disabled={isAnimating}
              variant="ghost"
              size="icon"
            >
              <RotateCcw className="w-4 h-4" />
            </Button>
          </div>

          {/* Traversal buttons */}
          <div className="flex flex-wrap gap-2 justify-center">
            {(['inorder', 'preorder', 'postorder', 'levelorder'] as const).map((type) => (
              <Button
                key={type}
                onClick={() => performTraversal(type)}
                disabled={isAnimating}
                variant="outline"
                size="sm"
              >
                <Play className="w-3 h-3 mr-1" />
                {type.charAt(0).toUpperCase() + type.slice(1)}
              </Button>
            ))}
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
          <div className="text-slate-500 text-xs mb-1">Search</div>
          <div className="font-bold text-green-600">O(log n)</div>
        </div>
        <div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-3">
          <div className="text-slate-500 text-xs mb-1">Insert</div>
          <div className="font-bold text-green-600">O(log n)</div>
        </div>
        <div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-3">
          <div className="text-slate-500 text-xs mb-1">Delete</div>
          <div className="font-bold text-green-600">O(log n)</div>
        </div>
      </div>
    </div>
  );
}

export default TreeVisualization;
