import React from 'react';
import type { TreeViewProps } from '../types';
import { TreeProvider, useTreeContext } from '../context/TreeContext';
import { TreeNode } from './TreeNode';
import './TreeView.css';

const TreeViewContent: React.FC<Omit<TreeViewProps, 'data'>> = ({
  lazyLoadChildren,
  onNodeMove,
}) => {
  const { nodes, moveNode } = useTreeContext();

  const handleDragStart = (e: React.DragEvent, nodeId: string) => {
    console.log(`🔴 Drag started: ${nodeId}`);
    e.dataTransfer!.effectAllowed = 'move';
    e.dataTransfer!.setData('text/plain', nodeId);
    e.stopPropagation();
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer!.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, parentId?: string) => {
    e.preventDefault();
    e.stopPropagation();

    const sourceNodeId = e.dataTransfer!.getData('text/plain');
    console.log(`🟢 Drop triggered - Source: ${sourceNodeId}, Target Parent: ${parentId}`);
    
    if (!sourceNodeId) {
      console.log('❌ No source node ID found');
      return;
    }

    if (sourceNodeId === parentId) {
      console.log('❌ Cannot move node to itself');
      return;
    }

    // Check if moving to own child
    if (parentId && isDescendant(sourceNodeId, parentId)) {
      console.log('❌ Cannot move node to its own child');
      return;
    }

    console.log('✅ Move is valid, executing moveNode');
    moveNode(sourceNodeId, parentId);
    onNodeMove?.(sourceNodeId, parentId);
  };

  const isDescendant = (nodeId: string, potentialParentId?: string): boolean => {
    if (!potentialParentId) return false;

    const traverse = (id: string): boolean => {
      const node = nodes.get(id);
      if (!node || !node.children) return false;

      for (const child of node.children) {
        if (child.id === nodeId) return true;
        if (traverse(child.id)) return true;
      }
      return false;
    };

    return traverse(potentialParentId);
  };

  const rootNodes = Array.from(nodes.values()).filter((node) => !node.parentId);

  const handleContainerDrop = (e: React.DragEvent) => {
    console.log('📌 Container drop detected (root level)');
    handleDrop(e, undefined); // Drop at root level
  };

  return (
    <div 
      className="tree-view-container"
      onDragOver={handleDragOver}
      onDrop={handleContainerDrop}
    >
      {rootNodes.map((node) => (
        <TreeNode
          key={node.id}
          node={node}
          level={0}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDrop={handleDrop}
          lazyLoadChildren={lazyLoadChildren}
        />
      ))}
    </div>
  );
};

export const TreeView: React.FC<TreeViewProps> = ({
  data,
  onNodeAdd,
  onNodeRemove,
  onNodeUpdate,
  onNodeExpand,
  onNodeCollapse,
  onNodeMove,
  lazyLoadChildren,
}) => {
  return (
    <TreeProvider initialData={data} lazyLoadChildren={lazyLoadChildren}>
      <TreeViewContent
        onNodeAdd={onNodeAdd}
        onNodeRemove={onNodeRemove}
        onNodeUpdate={onNodeUpdate}
        onNodeExpand={onNodeExpand}
        onNodeCollapse={onNodeCollapse}
        onNodeMove={onNodeMove}
        lazyLoadChildren={lazyLoadChildren}
      />
    </TreeProvider>
  );
};
