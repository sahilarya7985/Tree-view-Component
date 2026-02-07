export interface TreeNode {
  id: string;
  label: string;
  children?: TreeNode[];
  isLoading?: boolean;
  isExpanded?: boolean;
  hasChildren?: boolean;
  parentId?: string;
}

export interface TreeViewProps {
  data: TreeNode[];
  onNodeAdd?: (parentId: string, label: string) => void;
  onNodeRemove?: (nodeId: string) => void;
  onNodeUpdate?: (nodeId: string, label: string) => void;
  onNodeExpand?: (nodeId: string) => void;
  onNodeCollapse?: (nodeId: string) => void;
  onNodeMove?: (nodeId: string, newParentId?: string) => void;
  lazyLoadChildren?: (nodeId: string) => Promise<TreeNode[]>;
}

export interface TreeContextType {
  nodes: Map<string, TreeNode>;
  expandedNodes: Set<string>;
  editingNodeId: string | null;
  toggleNode: (nodeId: string) => void;
  startEditing: (nodeId: string) => void;
  stopEditing: () => void;
  updateNodeLabel: (nodeId: string, newLabel: string) => void;
  addChildNode: (parentId: string, label: string) => void;
  removeNode: (nodeId: string) => void;
  moveNode: (nodeId: string, newParentId?: string) => void;
  loadChildren: (nodeId: string) => Promise<void>;
}
