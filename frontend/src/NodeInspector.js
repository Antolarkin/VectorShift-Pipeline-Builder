// NodeInspector.js
// Side panel showing details of the selected node

import { useStore } from './store';
import { shallow } from 'zustand/shallow';

const selector = (state) => ({
  nodes: state.nodes,
  edges: state.edges,
  selectedNode: state.selectedNode,
  setSelectedNode: state.setSelectedNode,
  removeNode: state.removeNode,
  duplicateNode: state.duplicateNode,
});

const NodeInspector = () => {
  const { nodes, edges, selectedNode, setSelectedNode, removeNode, duplicateNode } = useStore(selector, shallow);
  const node = nodes.find(n => n.id === selectedNode);

  const connectedEdges = edges.filter(e => e.source === selectedNode || e.target === selectedNode);
  const inputEdges = connectedEdges.filter(e => e.target === selectedNode);
  const outputEdges = connectedEdges.filter(e => e.source === selectedNode);

  if (!selectedNode || !node) {
    return (
      <div style={panelStyle}>
        <div style={{ fontSize: '12px', color: '#a0aec0', textAlign: 'center', padding: '20px' }}>
          Select a node to inspect
        </div>
      </div>
    );
  }

  return (
    <div style={panelStyle}>
      <div style={{ fontSize: '13px', fontWeight: 600, color: '#2d3748', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#4A90D9', display: 'inline-block' }} />
        Node Inspector
      </div>

      <div style={sectionStyle}>
        <div style={labelStyle}>ID</div>
        <div style={valueStyle}>{node.id}</div>
      </div>
      <div style={sectionStyle}>
        <div style={labelStyle}>Type</div>
        <div style={valueStyle}>{node.type}</div>
      </div>
      <div style={sectionStyle}>
        <div style={labelStyle}>Position</div>
        <div style={valueStyle}>x: {Math.round(node.position.x)}, y: {Math.round(node.position.y)}</div>
      </div>

      <div style={{ borderTop: '1px solid #e2e8f0', margin: '8px 0', paddingTop: '8px' }}>
        <div style={labelStyle}>Connections</div>
        <div style={{ fontSize: '12px', color: '#4a5568', marginTop: '4px' }}>
          <div>🔗 {inputEdges.length} input(s)</div>
          <div>🔗 {outputEdges.length} output(s)</div>
        </div>
      </div>

      <div style={{ display: 'flex', gap: '6px', marginTop: '12px' }}>
        <button onClick={() => duplicateNode(node.id)} style={btnStyle}>
          🔁 Duplicate
        </button>
        <button onClick={() => { removeNode(node.id); setSelectedNode(null); }} style={{ ...btnStyle, background: '#FFF5F5', color: '#E53E3E' }}>
          🗑️ Delete
        </button>
      </div>
    </div>
  );
};

const panelStyle = {
  width: '220px',
  background: '#ffffff',
  borderLeft: '1px solid #e2e8f0',
  padding: '16px',
  fontFamily: "'Inter', sans-serif",
  fontSize: '13px',
  overflowY: 'auto',
};

const sectionStyle = {
  marginBottom: '6px',
};

const labelStyle = {
  fontSize: '11px',
  fontWeight: 600,
  color: '#a0aec0',
  textTransform: 'uppercase',
  letterSpacing: '0.5px',
};

const valueStyle = {
  fontSize: '12px',
  color: '#2d3748',
  fontFamily: "'Fira Code', monospace",
  marginTop: '2px',
};

const btnStyle = {
  flex: 1,
  padding: '6px 8px',
  fontSize: '11px',
  fontWeight: 500,
  border: '1px solid #e2e8f0',
  borderRadius: '6px',
  background: '#f7fafc',
  cursor: 'pointer',
  transition: 'background 0.15s ease',
};

export default NodeInspector;