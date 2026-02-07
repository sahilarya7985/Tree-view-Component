import React, { createContext, useContext, useState, useCallback } from 'react';
import type { ReactNode } from 'react';
import type { TreeNode, TreeContextType } from '../types';

const TreeContext = createContext<TreeContextType | undefined>(undefined);

interface TreeProviderProps {
  children: ReactNode;
  initialData: TreeNode[];
  lazyLoadChildren?: (nodeId: string) => Promise<TreeNode[]>;
}

export const TreeProvider: React.FC<TreeProviderProps> = ({
  children,
  initialData,
  lazyLoadChildren,
}) => {
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [data, setData] = useState<TreeNode[]>(initialData);

  const nodesMap = useCallback(() => {
    const map = new Map<string, TreeNode>();
    const traverse = (nodes: TreeNode[], parentId?: string) => {
      nodes.forEach((node) => {
        const nodeWithParent: TreeNode = {
          ...node,
          parentId,
          isExpanded: expandedNodes.has(node.id),
        };
        map.set(node.id, nodeWithParent);
        if (node.children) {
          traverse(node.children, node.id);
        }
      });
    };
    traverse(data);
    return map;
  }, [data, expandedNodes]);

  const toggleNode = useCallback((nodeId: string) => {
    setExpandedNodes((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(nodeId)) {
        newSet.delete(nodeId);
      } else {
        newSet.add(nodeId);
      }
      return newSet;
    });
  }, []);

  const startEditing = useCallback((nodeId: string) => {
    setEditingNodeId(nodeId);
  }, []);

  const stopEditing = useCallback(() => {
    setEditingNodeId(null);
  }, []);

  const updateNodeLabel = useCallback((nodeId: string, newLabel: string) => {
    setData((prevData) => {
      const updateRecursive = (nodes: TreeNode[]): TreeNode[] => {
        return nodes.map((node) => {
          if (node.id === nodeId) {
            return { ...node, label: newLabel };
          }
          if (node.children) {
            return { ...node, children: updateRecursive(node.children) };
          }
          return node;
        });
      };
      return updateRecursive(prevData);
    });
    stopEditing();
  }, [stopEditing]);

  const addChildNode = useCallback((parentId: string, label: string) => {
    const newNode: TreeNode = {
      id: `node-${Date.now()}-${Math.random()}`,
      label,
      children: [],
      isExpanded: false,
    };

    setData((prevData) => {
      const addRecursive = (nodes: TreeNode[]): TreeNode[] => {
        return nodes.map((node) => {
          if (node.id === parentId) {
            return {
              ...node,
              children: [...(node.children || []), newNode],
            };
          }
          if (node.children) {
            return { ...node, children: addRecursive(node.children) };
          }
          return node;
        });
      };
      return addRecursive(prevData);
    });
  }, []);

  const removeNode = useCallback((nodeId: string) => {
    setData((prevData) => {
      const removeRecursive = (nodes: TreeNode[]): TreeNode[] => {
        return nodes
          .filter((node) => node.id !== nodeId)
          .map((node) => {
            if (node.children) {
              return { ...node, children: removeRecursive(node.children) };
            }
            return node;
          });
      };
      return removeRecursive(prevData);
    });
  }, []);

  const moveNode = useCallback((nodeId: string, newParentId?: string) => {
    console.log(`📦 moveNode called: nodeId=${nodeId}, newParentId=${newParentId}`);
    
    setData((prevData) => {
      let nodeToMove: TreeNode | null = null;

      // Step 1: Find and remove the node from its current location
      const removeNode = (nodes: TreeNode[]): TreeNode[] => {
        return nodes
          .filter((node) => {
            if (node.id === nodeId) {
              nodeToMove = JSON.parse(JSON.stringify(node)); // Deep copy
              console.log(`✅ Found node to move: ${nodeId}`);
              return false; // Remove this node
            }
            return true;
          })
          .map((node) => ({
            ...node,
            children: node.children ? removeNode(node.children) : undefined,
          }));
      };

      // Remove the node first
      let updatedData = removeNode(prevData);

      // Check if node was found
      if (!nodeToMove) {
        console.log(`❌ Node not found: ${nodeId}`);
        return prevData; // Node not found, no change
      }

      // Step 2: Add the node to the new parent
      if (newParentId) {
        const addNodeToParent = (nodes: TreeNode[]): TreeNode[] => {
          return nodes.map((node) => {
            if (node.id === newParentId) {
              console.log(`✅ Adding node to parent: ${newParentId}`);
              return {
                ...node,
                children: [...(node.children || []), nodeToMove!],
              };
            }
            if (node.children && node.children.length > 0) {
              return {
                ...node,
                children: addNodeToParent(node.children),
              };
            }
            return node;
          });
        };
        updatedData = addNodeToParent(updatedData);
      } else {
        console.log(`✅ Adding node to root level`);
        updatedData = [...updatedData, nodeToMove];
      }

      console.log(`🔄 Updated tree - node ${nodeId} moved`, updatedData);
      return updatedData;
    });
  }, []);

  const loadChildren = useCallback(
    async (nodeId: string) => {
      if (!lazyLoadChildren) return;

      setData((prevData) => {
        const updateRecursive = (nodes: TreeNode[]): TreeNode[] => {
          return nodes.map((node) => {
            if (node.id === nodeId) {
              return { ...node, isLoading: true };
            }
            if (node.children) {
              return { ...node, children: updateRecursive(node.children) };
            }
            return node;
          });
        };
        return updateRecursive(prevData);
      });

      try {
        const children = await lazyLoadChildren(nodeId);
        setData((prevData) => {
          const updateRecursive = (nodes: TreeNode[]): TreeNode[] => {
            return nodes.map((node) => {
              if (node.id === nodeId) {
                return { ...node, children, isLoading: false };
              }
              if (node.children) {
                return { ...node, children: updateRecursive(node.children) };
              }
              return node;
            });
          };
          return updateRecursive(prevData);
        });
      } catch (error) {
        console.error('Failed to load children:', error);
        setData((prevData) => {
          const updateRecursive = (nodes: TreeNode[]): TreeNode[] => {
            return nodes.map((node) => {
              if (node.id === nodeId) {
                return { ...node, isLoading: false };
              }
              if (node.children) {
                return { ...node, children: updateRecursive(node.children) };
              }
              return node;
            });
          };
          return updateRecursive(prevData);
        });
      }
    },
    [lazyLoadChildren]
  );

  const value: TreeContextType = {
    nodes: nodesMap(),
    expandedNodes,
    editingNodeId,
    toggleNode,
    startEditing,
    stopEditing,
    updateNodeLabel,
    addChildNode,
    removeNode,
    moveNode,
    loadChildren,
  };

  return <TreeContext.Provider value={value}>{children}</TreeContext.Provider>;
};

export const useTreeContext = (): TreeContextType => {
  const context = useContext(TreeContext);
  if (!context) {
    throw new Error('useTreeContext must be used within a TreeProvider');
  }
  return context;
};
