import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Play, RotateCcw, ChevronRight, ChevronLeft } from 'lucide-react';
import { AikoSpeechBubble } from '@/components/aiko';

interface GraphNode {
  id: string;
  x: number;
  y: number;
  label: string;
  isVisited?: boolean;
  isVisiting?: boolean;
  distance?: number;
}

interface GraphEdge {
  from: string;
  to: string;
  weight: number;
  isHighlighted?: boolean;
}

interface GraphVisualizationProps {
  mode?: 'teaching' | 'guided' | 'practice';
  onStepComplete?: () => void;
}

// Comprehensive teaching content for Graphs
const teachingSteps = [
  {
    title: "What is a Graph?",
    aikoText: "A graph is a collection of nodes (vertices) connected by edges. Unlike trees, graphs can have cycles and multiple paths between nodes!",
    subtext: "Graphs model real-world networks: social networks, road maps, computer networks, dependency graphs, and more!",
  },
  {
    title: "Graph Representations",
    aikoText: "Two main ways to store graphs: Adjacency Matrix (2D array, fast lookup) and Adjacency List (space efficient for sparse graphs).",
    subtext: "Adjacency Matrix: O(1) edge lookup, O(V²) space. Adjacency List: O(V+E) space, O(degree) edge lookup.",
  },
  {
    title: "BFS - Breadth First Search",
    aikoText: "BFS explores level by level using a queue. Perfect for finding shortest path in UNWEIGHTED graphs!",
    subtext: "Uses Queue (FIFO). Visits all neighbors before moving to next level. Time: O(V + E). Space: O(V).",
  },
  {
    title: "DFS - Depth First Search",
    aikoText: "DFS explores as deep as possible before backtracking. Uses a stack (or recursion). Great for cycle detection and topological sort!",
    subtext: "Uses Stack (LIFO) or recursion. Goes deep first, then backtracks. Time: O(V + E). Space: O(V).",
  },
  {
    title: "BFS vs DFS - When to Use?",
    aikoText: "BFS: Shortest path in unweighted graphs, level-order traversal. DFS: Cycle detection, topological sort, path finding, maze solving.",
    subtext: "Both visit all vertices and edges, but in different orders. Choose based on your problem requirements!",
  },
  {
    title: "Dijkstra's Algorithm - Weighted Shortest Path",
    aikoText: "Dijkstra finds the shortest path in WEIGHTED graphs with non-negative edges. Uses a priority queue (or greedy approach).",
    subtext: "Time: O((V+E) log V) with min-heap. Cannot handle negative weights - use Bellman-Ford for that!",
  },
  {
    title: "Why Dijkstra Fails with Negative Weights",
    aikoText: "Dijkstra greedily commits to shortest paths. Negative edges might reveal shorter paths later, breaking the algorithm's assumption!",
    subtext: "Example: A→B costs 5, but A→C→B costs 3 (with negative edge). Dijkstra picks A→B and never reconsiders.",
  },
  {
    title: "Topological Sort - Ordering Dependencies",
    aikoText: "Topological sort orders vertices so all dependencies come before dependents. Used in task scheduling, build systems, course prerequisites!",
    subtext: "Only works on DAGs (Directed Acyclic Graphs). Uses DFS or Kahn's algorithm (in-degree counting).",
  },
  {
    title: "Weighted vs Unweighted Graphs",
    aikoText: "Unweighted: All edges equal (BFS for shortest path). Weighted: Edges have costs (Dijkstra, Bellman-Ford, Floyd-Warshall).",
    subtext: "Weighted graphs model real costs: distance, time, money. Choose algorithm based on weight characteristics.",
  },
  {
    title: "Directed vs Undirected Graphs",
    aikoText: "Directed: One-way edges (Twitter follows). Undirected: Two-way edges (Facebook friendships). Some algorithms work differently!",
    subtext: "Directed graphs can have strongly connected components. Undirected graphs have simple connected components.",
  },
  {
    title: "Common Applications",
    aikoText: "GPS Navigation, Social Network Analysis, Web Crawling, Dependency Resolution, Network Routing, Game AI Pathfinding - graphs power them all!",
    subtext: "Any problem involving connections, paths, or relationships can be modeled as a graph problem.",
  },
  {
    title: "Common Pitfalls",
    aikoText: "Infinite loops in cyclic graphs (use visited set!), stack overflow in deep recursion, wrong algorithm for weighted/unweighted, forgetting edge cases!",
    subtext: "Always track visited nodes. Consider iterative DFS for deep graphs. Check for negative weights before using Dijkstra.",
  },
];

export function GraphVisualization({ mode = 'practice', onStepComplete }: GraphVisualizationProps) {
  const initialNodes: GraphNode[] = [
    { id: 'A', x: 100, y: 100, label: 'A' },
    { id: 'B', x: 250, y: 50, label: 'B' },
    { id: 'C', x: 400, y: 100, label: 'C' },
    { id: 'D', x: 100, y: 200, label: 'D' },
    { id: 'E', x: 250, y: 200, label: 'E' },
    { id: 'F', x: 400, y: 200, label: 'F' },
  ];

  const initialEdges: GraphEdge[] = [
    { from: 'A', to: 'B', weight: 4 },
    { from: 'A', to: 'D', weight: 2 },
    { from: 'B', to: 'C', weight: 3 },
    { from: 'B', to: 'E', weight: 1 },
    { from: 'C', to: 'F', weight: 5 },
    { from: 'D', to: 'E', weight: 3 },
    { from: 'E', to: 'F', weight: 2 },
    { from: 'B', to: 'D', weight: 1 },
  ];

  const [nodes, setNodes] = useState<GraphNode[]>(initialNodes);
  const [edges] = useState<GraphEdge[]>(initialEdges);
  const [isAnimating, setIsAnimating] = useState(false);
  const [message, setMessage] = useState('');
  const [visitedOrder, setVisitedOrder] = useState<string[]>([]);
  const [algorithm, setAlgorithm] = useState<'bfs' | 'dfs' | 'dijkstra'>('bfs');
  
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
    setNodes(initialNodes.map(n => ({ ...n, isVisited: false, isVisiting: false, distance: undefined })));
    setMessage('');
    setVisitedOrder([]);
  };

  const getNeighbors = (nodeId: string): string[] => {
    const neighbors: string[] = [];
    edges.forEach(edge => {
      if (edge.from === nodeId) neighbors.push(edge.to);
      if (edge.to === nodeId) neighbors.push(edge.from);
    });
    return neighbors;
  };

  const performBFS = async () => {
    setIsAnimating(true);
    setMessage('Starting BFS from node A...');
    
    const queue: string[] = ['A'];
    const visited = new Set<string>();
    const order: string[] = [];

    while (queue.length > 0) {
      const currentId = queue.shift()!;
      
      if (visited.has(currentId)) continue;
      
      visited.add(currentId);
      order.push(currentId);
      setVisitedOrder([...order]);

      setNodes(prev => prev.map(n => 
        n.id === currentId ? { ...n, isVisiting: true } : n
      ));
      setMessage(`Visiting node ${currentId}`);
      await delay(700);

      setNodes(prev => prev.map(n => 
        n.id === currentId ? { ...n, isVisiting: false, isVisited: true } : n
      ));

      const neighbors = getNeighbors(currentId);
      for (const neighbor of neighbors) {
        if (!visited.has(neighbor)) {
          queue.push(neighbor);
        }
      }
    }

    setMessage('✓ BFS traversal complete!');
    setIsAnimating(false);
    onStepComplete?.();
  };

  const performDFS = async () => {
    setIsAnimating(true);
    setMessage('Starting DFS from node A...');
    
    const visited = new Set<string>();
    const order: string[] = [];

    const dfs = async (nodeId: string) => {
      if (visited.has(nodeId)) return;
      
      visited.add(nodeId);
      order.push(nodeId);
      setVisitedOrder([...order]);

      setNodes(prev => prev.map(n => 
        n.id === nodeId ? { ...n, isVisiting: true } : n
      ));
      setMessage(`Visiting node ${nodeId}`);
      await delay(700);

      setNodes(prev => prev.map(n => 
        n.id === nodeId ? { ...n, isVisiting: false, isVisited: true } : n
      ));

      const neighbors = getNeighbors(nodeId);
      for (const neighbor of neighbors) {
        await dfs(neighbor);
      }
    };

    await dfs('A');
    setMessage('✓ DFS traversal complete!');
    setIsAnimating(false);
    onStepComplete?.();
  };

  const performDijkstra = async () => {
    setIsAnimating(true);
    setMessage('Starting Dijkstra from node A...');

    const distances: Record<string, number> = {};
    const visited = new Set<string>();
    const order: string[] = [];

    nodes.forEach(n => distances[n.id] = Infinity);
    distances['A'] = 0;

    while (visited.size < nodes.length) {
      // Find unvisited node with minimum distance
      let minNode: string | null = null;
      let minDist = Infinity;

      for (const node of nodes) {
        if (!visited.has(node.id) && distances[node.id] < minDist) {
          minDist = distances[node.id];
          minNode = node.id;
        }
      }

      if (!minNode || minDist === Infinity) break;

      visited.add(minNode);
      order.push(minNode);
      setVisitedOrder([...order]);

      setNodes(prev => prev.map(n => 
        n.id === minNode ? { ...n, isVisiting: true, distance: distances[n.id] } : n
      ));
      setMessage(`Processing node ${minNode}, distance: ${distances[minNode]}`);
      await delay(700);

      // Update distances to neighbors
      const neighborEdges = edges.filter(e => e.from === minNode || e.to === minNode);
      for (const edge of neighborEdges) {
        const neighbor = edge.from === minNode ? edge.to : edge.from;
        const newDist = distances[minNode] + edge.weight;
        
        if (newDist < distances[neighbor]) {
          distances[neighbor] = newDist;
        }
      }

      setNodes(prev => prev.map(n => 
        n.id === minNode ? { ...n, isVisiting: false, isVisited: true } : n
      ));
    }

    setMessage('✓ Shortest paths calculated!');
    setIsAnimating(false);
    onStepComplete?.();
  };

  const startAlgorithm = () => {
    reset();
    switch (algorithm) {
      case 'bfs':
        performBFS();
        break;
      case 'dfs':
        performDFS();
        break;
      case 'dijkstra':
        performDijkstra();
        break;
    }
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

  const getEdgePosition = (edge: GraphEdge) => {
    const from = nodes.find(n => n.id === edge.from)!;
    const to = nodes.find(n => n.id === edge.to)!;
    return { x1: from.x, y1: from.y, x2: to.x, y2: to.y };
  };

  const getEdgeMidpoint = (edge: GraphEdge) => {
    const pos = getEdgePosition(edge);
    return {
      x: (pos.x1 + pos.x2) / 2,
      y: (pos.y1 + pos.y2) / 2,
    };
  };

  const currentStep = teachingSteps[teachingStep];

  return (
    <div className="space-y-6">
      {/* Teaching Mode Panel */}
      {showTeaching && currentStep && (
        <div className="bg-gradient-to-r from-fuchsia-50 to-purple-50 dark:from-fuchsia-900/20 dark:to-purple-900/20 rounded-2xl p-6 border-2 border-fuchsia-200 dark:border-fuchsia-800">
          <div className="flex items-start gap-4">
            <div className="flex-1">
              <h3 className="text-lg font-bold text-fuchsia-700 dark:text-fuchsia-400 mb-2">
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
          <div className="flex items-center justify-between mt-4 pt-4 border-t border-fuchsia-200 dark:border-fuchsia-800">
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

      {/* Graph Visualization */}
      <div className="bg-slate-50 dark:bg-slate-900 rounded-2xl p-4 overflow-x-auto">
        <svg viewBox="0 0 500 300" className="w-full h-auto min-w-[500px]">
          {/* Edges */}
          {edges.map((edge, i) => {
            const pos = getEdgePosition(edge);
            const mid = getEdgeMidpoint(edge);
            return (
              <g key={i}>
                <line
                  x1={pos.x1}
                  y1={pos.y1}
                  x2={pos.x2}
                  y2={pos.y2}
                  stroke={edge.isHighlighted ? '#EC4899' : '#CBD5E1'}
                  strokeWidth={edge.isHighlighted ? '3' : '2'}
                />
                <circle
                  cx={mid.x}
                  cy={mid.y}
                  r="12"
                  fill="white"
                  stroke="#CBD5E1"
                  strokeWidth="1"
                />
                <text
                  x={mid.x}
                  y={mid.y}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill="#64748B"
                  fontSize="10"
                  fontWeight="bold"
                >
                  {edge.weight}
                </text>
              </g>
            );
          })}

          {/* Nodes */}
          <AnimatePresence>
            {nodes.map((node) => (
              <motion.g key={node.id}>
                <motion.circle
                  cx={node.x}
                  cy={node.y}
                  r="25"
                  animate={{
                    fill: node.isVisiting
                      ? '#EC4899'
                      : node.isVisited
                      ? '#10B981'
                      : 'url(#graphNodeGradient)',
                    filter: node.isVisiting
                      ? 'drop-shadow(0 0 15px rgba(236, 72, 153, 0.8))'
                      : node.isVisited
                      ? 'drop-shadow(0 0 10px rgba(16, 185, 129, 0.6))'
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
                  fontSize="16"
                  fontWeight="bold"
                >
                  {node.label}
                </text>
                {node.distance !== undefined && (
                  <text
                    x={node.x}
                    y={node.y + 40}
                    textAnchor="middle"
                    fill="#EC4899"
                    fontSize="12"
                    fontWeight="bold"
                  >
                    d: {node.distance === Infinity ? '∞' : node.distance}
                  </text>
                )}
              </motion.g>
            ))}
          </AnimatePresence>

          <defs>
            <linearGradient id="graphNodeGradient" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#3B82F6" />
              <stop offset="100%" stopColor="#8B5CF6" />
            </linearGradient>
          </defs>
        </svg>
      </div>

      {/* Visited Order */}
      {visitedOrder.length > 0 && (
        <div className="bg-slate-100 dark:bg-slate-800 rounded-xl p-4">
          <div className="text-sm text-slate-500 mb-2">
            {algorithm.toUpperCase()} Order:
          </div>
          <div className="flex flex-wrap gap-2">
            {visitedOrder.map((nodeId, i) => (
              <motion.div
                key={`${nodeId}-${i}`}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                className="w-10 h-10 rounded-lg bg-gradient-to-br from-green-400 to-emerald-500 flex items-center justify-center text-white font-bold"
              >
                {nodeId}
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Controls */}
      {mode !== 'teaching' && (
        <div className="bg-white dark:bg-slate-800 rounded-2xl p-4 space-y-4">
          {/* Algorithm selector */}
          <div className="flex flex-wrap gap-2 justify-center">
            {(['bfs', 'dfs', 'dijkstra'] as const).map((algo) => (
              <button
                key={algo}
                onClick={() => !isAnimating && setAlgorithm(algo)}
                disabled={isAnimating}
                className={`
                  px-4 py-2 rounded-lg text-sm font-medium transition-all
                  ${algorithm === algo
                    ? 'bg-gradient-to-r from-pink-500 to-purple-500 text-white'
                    : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                  }
                  ${isAnimating ? 'opacity-50 cursor-not-allowed' : ''}
                `}
              >
                {algo.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Action buttons */}
          <div className="flex gap-3 justify-center">
            <Button
              onClick={startAlgorithm}
              disabled={isAnimating}
              className="bg-gradient-to-r from-green-500 to-emerald-500"
            >
              <Play className="w-4 h-4 mr-1" />
              Start {algorithm.toUpperCase()}
            </Button>
            <Button
              onClick={reset}
              disabled={isAnimating}
              variant="outline"
            >
              <RotateCcw className="w-4 h-4 mr-1" />
              Reset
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
              : 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400'
            }
          `}
        >
          {message}
        </motion.div>
      )}

      {/* Algorithm info */}
      <div className="grid grid-cols-3 gap-3 text-center text-sm">
        <div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-3">
          <div className="text-slate-500 text-xs mb-1">BFS Time</div>
          <div className="font-bold text-green-600">O(V + E)</div>
        </div>
        <div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-3">
          <div className="text-slate-500 text-xs mb-1">DFS Time</div>
          <div className="font-bold text-blue-600">O(V + E)</div>
        </div>
        <div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-3">
          <div className="text-slate-500 text-xs mb-1">Dijkstra</div>
          <div className="font-bold text-purple-600">O((V+E)log V)</div>
        </div>
      </div>
    </div>
  );
}

export default GraphVisualization;
