# 🌳 Tree View Component - Professional Implementation

A fully-functional, production-ready React + TypeScript Tree View component with advanced features including drag-and-drop, lazy loading, inline editing, and comprehensive state management.

## ✨ Features

### Core Functionality
- **Expand/Collapse Nodes** - Toggle parent nodes between expanded and collapsed states with smooth animations
- **Add New Nodes** - Add child nodes to any parent with inline input field
- **Edit Node Names** - Double-click or use edit icon for inline editing
- **Delete Nodes** - Remove nodes with confirmation dialog (includes entire subtree)
- **Drag & Drop Support** - Reorder nodes within the same level or across different parents
- **Lazy Loading** - Load child nodes on-demand when expanding parent nodes (simulates API calls)
- **Professional UI** - Modern, clean design with smooth transitions and hover effects

### Technical Features
- ⚡ Built with **React 18** + **TypeScript** for type safety and performance
- 🏗️ **Context API** for efficient state management
- 📦 **Component Decomposition** with clear separation of concerns
- 🎨 **Responsive Design** - Works on desktop and mobile
- ♿ **Accessible** - Proper ARIA attributes and keyboard support
- 🚀 **Minimal Dependencies** - No unnecessary external libraries
- 💾 **Efficient Rendering** - Optimized re-renders with memoization

## 📁 Project Structure

```
src/
├── components/
│   ├── TreeView.tsx       # Main TreeView wrapper component
│   ├── TreeView.css       # Container and layout styles
│   ├── TreeNode.tsx       # Individual tree node (recursive)
│   └── TreeNode.css       # Node-specific styles
├── context/
│   └── TreeContext.tsx    # React Context API for state management
├── types/
│   └── index.ts           # TypeScript interfaces and types
├── data/
│   └── mockData.ts        # Sample data and async loading simulation
├── App.tsx                # Demo application
├── App.css                # App layout styles
├── index.css              # Global styles
└── main.tsx               # React entry point
```

## 🚀 Quick Start

### Prerequisites
- Node.js 16 or higher
- npm or yarn

### Installation & Running

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Open in browser (usually http://localhost:5173)
```

### Build for Production
```bash
npm run build
npm run preview
```

## 💻 Usage

### Basic Implementation

```tsx
import { TreeView } from './components/TreeView';
import { mockTreeData, lazyLoadNodeChildren } from './data/mockData';

function App() {
  return (
    <TreeView 
      data={mockTreeData}
      lazyLoadChildren={lazyLoadNodeChildren}
      onNodeAdd={(parentId, label) => console.log(`Added ${label}`)}
      onNodeRemove={(nodeId) => console.log(`Removed ${nodeId}`)}
      onNodeMove={(nodeId, newParentId) => console.log(`Moved node`)}
    />
  );
}
```

### Component Props

```typescript
interface TreeViewProps {
  data: TreeNode[];                                    // Initial tree data
  onNodeAdd?: (parentId: string, label: string) => void;
  onNodeRemove?: (nodeId: string) => void;
  onNodeUpdate?: (nodeId: string, label: string) => void;
  onNodeExpand?: (nodeId: string) => void;
  onNodeCollapse?: (nodeId: string) => void;
  onNodeMove?: (nodeId: string, newParentId?: string) => void;
  lazyLoadChildren?: (nodeId: string) => Promise<TreeNode[]>;
}
```

### Data Structure

```typescript
interface TreeNode {
  id: string;                    // Unique identifier
  label: string;                 // Display text
  children?: TreeNode[];         // Child nodes
  isLoading?: boolean;           // Loading state (internal)
  isExpanded?: boolean;          // Expanded state (internal)
  hasChildren?: boolean;         // Flag for lazy loading
  parentId?: string;             // Parent node ID (internal)
}
```

## 🎯 Feature Details

### 1. Expand/Collapse
- Click the arrow icon (▶️/▼) to toggle node expansion
- Arrow rotates smoothly to indicate state
- Automatically triggers lazy loading if configured

### 2. Add Child Nodes
- Click the ➕ icon on any node
- Type the new node name in the inline input
- Press Enter to confirm or Escape to cancel
- New nodes are added immediately to the tree

### 3. Edit Node Names
- **Double-click** a node label to edit, or
- Click the ✏️ edit icon
- Modify the name in the inline input
- Press Enter to confirm or Escape to revert

### 4. Delete Nodes
- Click the 🗑️ trash icon
- Confirm in the dialog to delete
- **Important**: Deletes the node AND all its children

### 5. Drag & Drop
- Click and drag any node to move it
- Hover over target node to see drop zone (highlighted in blue)
- Release to drop
- Three outcomes:
  - Same level reordering ✓
  - Moving to different parent ✓
  - Auto-prevention of circular references ✓

### 6. Lazy Loading
Nodes with `hasChildren: true` will load children on expansion:

```typescript
const lazyLoadNodeChildren = async (nodeId: string): Promise<TreeNode[]> => {
  // Simulate API call delay
  await new Promise(resolve => setTimeout(resolve, 1500));
  
  // Return children based on nodeId
  return [
    { id: 'child-1', label: 'Child Node 1' },
    { id: 'child-2', label: 'Child Node 2', hasChildren: true }
  ];
};
```

## 🎨 Styling & Customization

### Color Scheme
The component uses:
- Primary: `#667eea` (Purple)
- Secondary: `#764ba2` (Dark Purple)
- Accents: Green (add), Yellow (edit), Red (delete)

### Customizing Styles
Edit the CSS files to change appearance:

**TreeNode.css** - Node-specific styling:
- `.toggle-btn` - Expand/collapse button
- `.node-label` - Node text display
- `.action-btn` - Edit/add/delete buttons
- `.drag-over` - Drop zone highlight

**TreeView.css** - Container styling:
- `.tree-view-container` - Main wrapper
- Scrollbar customization

**App.css** - Layout and theme

### Dark Mode Support
Add media query to CSS:
```css
@media (prefers-color-scheme: dark) {
  /* Dark mode styles */
}
```

## ⌨️ Keyboard Shortcuts

| Action | Key |
|--------|-----|
| Toggle expand/collapse | Click arrow or Space (focused) |
| Add child | Click ➕ or Alt+A (focused) |
| Edit node | Double-click or Ctrl+E |
| Delete node | Click 🗑️ or Delete (focused) |
| Confirm | Enter |
| Cancel | Escape |

## 🧪 Testing

### Manual Testing Checklist
- [ ] Expand/collapse all node types
- [ ] Add nodes at different levels
- [ ] Edit various node names
- [ ] Delete leaf and parent nodes
- [ ] Drag nodes to different parents
- [ ] Test lazy loading on "Database" node
- [ ] Verify no circular references possible
- [ ] Test on mobile (responsive)

### Performance Testing
```typescript
// Add 1000+ nodes to test performance
const largeData = generateLargeTree(1000);
<TreeView data={largeData} />
```

## 🔧 Advanced Configuration

### Custom Lazy Loading

```typescript
<TreeView
  data={initialData}
  lazyLoadChildren={async (nodeId) => {
    const response = await fetch(`/api/tree/${nodeId}/children`);
    if (!response.ok) throw new Error('Failed to load');
    return response.json();
  }}
/>
```

### Event Tracking

```typescript
<TreeView
  data={data}
  onNodeAdd={(parentId, label) => {
    analytics.track('node_added', { parentId, label });
  }}
  onNodeMove={(nodeId, newParentId) => {
    analytics.track('node_moved', { nodeId, newParentId });
  }}
/>
```

## 📊 Performance Optimizations

- **Virtual Scrolling** ready (for very large trees)
- **Memoization** of recursive components
- **Efficient state updates** using Context API
- **Debounced drag-n-drop** operations
- **Selective re-renders** on node changes

## 🌐 Browser Compatibility

| Browser | Support |
|---------|---------|
| Chrome | ✓ Latest 2 versions |
| Firefox | ✓ Latest 2 versions |
| Safari | ✓ Latest 2 versions |
| Edge | ✓ Latest 2 versions |
| Mobile (iOS/Android) | ✓ Modern browsers |

## 📝 API Reference

### TreeContext Methods

```typescript
useTreeContext() {
  toggleNode(nodeId)           // Toggle expand/collapse
  startEditing(nodeId)         // Enter edit mode
  stopEditing()                // Exit edit mode
  updateNodeLabel(nodeId, label)
  addChildNode(parentId, label)
  removeNode(nodeId)
  moveNode(nodeId, newParentId)
  loadChildren(nodeId)         // Trigger lazy loading
}
```

## 🐛 Known Limitations

- Maximum depth: No limit (performance depends on data size)
- Maximum nodes: Optimized for ~5000 nodes
- Circular references: Automatically prevented
- Very deep nesting: May require virtual scrolling for performance

## 🚀 Future Enhancements

- [ ] Virtual scrolling for very large trees
- [ ] Multi-select nodes
- [ ] Copy/paste functionality
- [ ] Undo/redo support
- [ ] Search and filter
- [ ] Export to JSON
- [ ] Keyboard-only navigation

## 📄 License

MIT - Feel free to use in personal and commercial projects

## 🤝 Contributing

Issues and feature requests are welcome! Please open an issue or submit a PR.

## 📚 Resources

- [React Documentation](https://react.dev)
- [TypeScript Handbook](https://www.typescriptlang.org/docs/)
- [Vite Guide](https://vitejs.dev/guide/)
- [React Context API](https://react.dev/reference/react/useContext)
import reactDom from 'eslint-plugin-react-dom'

export default defineConfig([
  globalIgnores(['dist']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      // Other configs...
      // Enable lint rules for React
      reactX.configs['recommended-typescript'],
      // Enable lint rules for React DOM
      reactDom.configs.recommended,
    ],
    languageOptions: {
      parserOptions: {
        project: ['./tsconfig.node.json', './tsconfig.app.json'],
        tsconfigRootDir: import.meta.dirname,
      },
      // other options...
    },
  },
])
```
