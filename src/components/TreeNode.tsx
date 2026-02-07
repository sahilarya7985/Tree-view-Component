import React, { useState, useRef, useEffect } from 'react';
import type { TreeNode as TreeNodeType } from '../types';
import { useTreeContext } from '../context/TreeContext';
import './TreeNode.css';

interface TreeNodeProps {
  node: TreeNodeType;
  level: number;
  onDragStart?: (e: React.DragEvent, nodeId: string) => void;
  onDragOver?: (e: React.DragEvent) => void;
  onDrop?: (e: React.DragEvent, parentId?: string) => void;
  lazyLoadChildren?: (nodeId: string) => Promise<TreeNodeType[]>;
}

export const TreeNode: React.FC<TreeNodeProps> = ({
  node,
  level,
  onDragStart,
  onDragOver,
  onDrop,
  lazyLoadChildren,
}) => {
  const {
    expandedNodes,
    toggleNode,
    startEditing,
    stopEditing,
    editingNodeId,
    updateNodeLabel,
    addChildNode,
    removeNode,
    loadChildren,
  } = useTreeContext();

  const [editValue, setEditValue] = useState(node.label);
  const [showAddInput, setShowAddInput] = useState(false);
  const [newNodeName, setNewNodeName] = useState('');
  const [dragOverThis, setDragOverThis] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const editInputRef = useRef<HTMLInputElement>(null);
  const addInputRef = useRef<HTMLInputElement>(null);
  
  const isExpanded = expandedNodes.has(node.id);
  const hasChildren = node.children && node.children.length > 0;

  useEffect(() => {
    if (editingNodeId === node.id && editInputRef.current) {
      editInputRef.current.focus();
      editInputRef.current.select();
    }
  }, [editingNodeId, node.id]);

  useEffect(() => {
    if (showAddInput && addInputRef.current) {
      addInputRef.current.focus();
    }
  }, [showAddInput]);

  const handleToggle = async () => {
    toggleNode(node.id);
    
    // Only load if expanding and has lazy loading
    if (!isExpanded && lazyLoadChildren && (!hasChildren || node.children?.length === 0)) {
      setIsLoading(true);
      try {
        await loadChildren(node.id);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    startEditing(node.id);
  };

  const handleEditComplete = () => {
    if (editValue.trim()) {
      updateNodeLabel(node.id, editValue.trim());
    } else {
      setEditValue(node.label);
      stopEditing();
    }
  };

  const handleAddNode = () => {
    if (newNodeName.trim()) {
      addChildNode(node.id, newNodeName.trim());
      setNewNodeName('');
      setShowAddInput(false);
    }
  };

  const handleRemoveNode = (e: React.MouseEvent) => {
    e.stopPropagation();
    const confirmed = window.confirm(
      `Are you sure you want to delete "${node.label}" and all its children?`
    );
    if (confirmed) {
      removeNode(node.id);
    }
  };

  const handleAddClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowAddInput(true);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverThis(true);
    if (onDragOver) {
      onDragOver(e);
    }
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.currentTarget === e.target) {
      setDragOverThis(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOverThis(false);
    if (onDrop) {
      onDrop(e, node.id);
    }
  };

  const handleDragStart = (e: React.DragEvent) => {
    e.stopPropagation();
    if (onDragStart) {
      onDragStart(e, node.id);
    }
  };

  return (
    <div
      className={`tree-node-wrapper ${dragOverThis ? 'drag-over' : ''}`}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <div
        className="tree-node"
        style={{ paddingLeft: `${level * 20}px` }}
        draggable={true}
        onDragStart={handleDragStart}
      >
        <div className="tree-node-content">
          {hasChildren || node.hasChildren ? (
            <button
              className={`toggle-btn ${isExpanded ? 'expanded' : 'collapsed'}`}
              onClick={handleToggle}
              disabled={isLoading}
              type="button"
              title={isExpanded ? 'Collapse' : 'Expand'}
            >
              {isLoading ? '⏳' : isExpanded ? '▼' : '▶'}
            </button>
          ) : (
            <span className="toggle-btn-placeholder" />
          )}

          <div className="node-label-wrapper">
            {editingNodeId === node.id ? (
              <input
                ref={editInputRef}
                className="edit-input"
                type="text"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onBlur={handleEditComplete}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleEditComplete();
                  } else if (e.key === 'Escape') {
                    setEditValue(node.label);
                    stopEditing();
                  }
                }}
                onClick={(e) => e.stopPropagation()}
              />
            ) : (
              <span 
                className="node-label" 
                onDoubleClick={handleEdit}
                title={node.label}
              >
                {node.label}
              </span>
            )}
          </div>

          <div className="node-actions">
            <button
              className="action-btn edit-btn"
              onClick={handleEdit}
              title="Edit node"
              type="button"
            >
              ✏️
            </button>
            <button
              className="action-btn add-btn"
              onClick={handleAddClick}
              title="Add child node"
              type="button"
            >
              ➕
            </button>
            <button
              className="action-btn delete-btn"
              onClick={handleRemoveNode}
              title="Delete node"
              type="button"
            >
              🗑️
            </button>
          </div>
        </div>

        {showAddInput && (
          <div className="add-node-input" style={{ paddingLeft: `${(level + 1) * 20}px` }}>
            <input
              ref={addInputRef}
              type="text"
              placeholder="Enter node name..."
              value={newNodeName}
              onChange={(e) => setNewNodeName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  handleAddNode();
                } else if (e.key === 'Escape') {
                  setShowAddInput(false);
                  setNewNodeName('');
                }
              }}
              onClick={(e) => e.stopPropagation()}
            />
            <button 
              onClick={handleAddNode} 
              className="confirm-btn"
              type="button"
            >
              ✓
            </button>
            <button
              onClick={() => {
                setShowAddInput(false);
                setNewNodeName('');
              }}
              className="cancel-btn"
              type="button"
            >
              ✕
            </button>
          </div>
        )}
      </div>

      {isExpanded && hasChildren && (
        <div className="tree-children">
          {node.children!.map((child) => (
            <TreeNode
              key={child.id}
              node={child}
              level={level + 1}
              onDragStart={onDragStart}
              onDragOver={onDragOver}
              onDrop={onDrop}
              lazyLoadChildren={lazyLoadChildren}
            />
          ))}
        </div>
      )}
    </div>
  );
};
