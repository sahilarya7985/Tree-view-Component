import { TreeView } from './components/TreeView';
import { mockTreeData, lazyLoadNodeChildren } from './data/mockData';
import './App.css';

function App() {
  const handleNodeAdd = (parentId: string, label: string) => {
    console.log(`Added node "${label}" to parent ${parentId}`);
  };

  const handleNodeRemove = (nodeId: string) => {
    console.log(`Removed node ${nodeId}`);
  };

  const handleNodeUpdate = (nodeId: string, label: string) => {
    console.log(`Updated node ${nodeId} to "${label}"`);
  };

  const handleNodeExpand = (nodeId: string) => {
    console.log(`Expanded node ${nodeId}`);
  };

  const handleNodeCollapse = (nodeId: string) => {
    console.log(`Collapsed node ${nodeId}`);
  };

  const handleNodeMove = (nodeId: string, newParentId?: string) => {
    console.log(`Moved node ${nodeId} to parent ${newParentId || 'root'}`);
  };

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>🌳 Tree View Component</h1>
      </header>

      <main className="app-main">
        <section className="tree-section">
          <TreeView
            data={mockTreeData}
            onNodeAdd={handleNodeAdd}
            onNodeRemove={handleNodeRemove}
            onNodeUpdate={handleNodeUpdate}
            onNodeExpand={handleNodeExpand}
            onNodeCollapse={handleNodeCollapse}
            onNodeMove={handleNodeMove}
            lazyLoadChildren={lazyLoadNodeChildren}
          />
        </section>
      </main>


    </div>
  );
}

export default App;
