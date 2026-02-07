import type { TreeNode } from '../types';

export const mockTreeData: TreeNode[] = [
  {
    id: 'root-1',
    label: 'Frontend',
    children: [
      {
        id: 'node-1.1',
        label: 'React',
        children: [
          {
            id: 'node-1.1.1',
            label: 'Components',
            children: [
              { id: 'node-1.1.1.1', label: 'Button' },
              { id: 'node-1.1.1.2', label: 'Input' },
              { id: 'node-1.1.1.3', label: 'Modal' },
            ],
          },
          {
            id: 'node-1.1.2',
            label: 'Hooks',
            children: [
              { id: 'node-1.1.2.1', label: 'useState' },
              { id: 'node-1.1.2.2', label: 'useEffect' },
            ],
          },
        ],
      },
      {
        id: 'node-1.2',
        label: 'TypeScript',
        children: [
          {
            id: 'node-1.2.1',
            label: 'Types',
            children: [
              { id: 'node-1.2.1.1', label: 'Interfaces' },
              { id: 'node-1.2.1.2', label: 'Generics' },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'root-2',
    label: 'Backend',
    children: [
      {
        id: 'node-2.1',
        label: 'Node.js',
        children: [
          { id: 'node-2.1.1', label: 'Express' },
          { id: 'node-2.1.2', label: 'Middleware' },
        ],
      },
      {
        id: 'node-2.2',
        label: 'Database',
        hasChildren: true, // Mark for lazy loading
      },
    ],
  },
  {
    id: 'root-3',
    label: 'DevOps',
    children: [
      {
        id: 'node-3.1',
        label: 'Docker',
      },
      {
        id: 'node-3.2',
        label: 'Kubernetes',
      },
    ],
  },
];

// Simulate lazy loading of children
export const lazyLoadNodeChildren = async (nodeId: string): Promise<TreeNode[]> => {
  // Simulate API delay
  await new Promise((resolve) => setTimeout(resolve, 1500));

  const lazyLoadMap: Record<string, TreeNode[]> = {
    'node-2.2': [
      { id: 'node-2.2.1', label: 'MySQL' },
      { id: 'node-2.2.2', label: 'MongoDB' },
      { id: 'node-2.2.3', label: 'PostgreSQL' },
      { id: 'node-2.2.4', label: 'Redis' },
    ],
  };

  return lazyLoadMap[nodeId] || [];
};
