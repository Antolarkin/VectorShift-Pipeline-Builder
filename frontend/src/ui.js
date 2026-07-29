// ui.js - Enhanced with context menu, node inspector, and keyboard shortcuts

import { useState, useRef, useCallback, useEffect } from 'react';
import ReactFlow, { Controls, Background, MiniMap, SelectionMode } from 'reactflow';
import { useStore } from './store';
import { shallow } from 'zustand/shallow';
import { nodeTypes } from './nodes/nodeRegistry';
import ContextMenu from './ContextMenu';
import NodeInspector from './NodeInspector';

import 'reactflow/dist/style.css';

const gridSize = 20;
const proOptions = { hideAttribution: true };

const selector = (state) => ({
  nodes: state.nodes,
  edges: state.edges,
  getNodeID: state.getNodeID,
  addNode: state.addNode,
  removeNode: state.removeNode,
  duplicateNode: state.duplicateNode,
  onNodesChange: state.onNodesChange,
  onEdgesChange: state.onEdgesChange,
  onConnect: state.onConnect,
  setSelectedNode: state.setSelectedNode,
  undo: state.undo,
  redo: state.redo,
  savePipeline: state.savePipeline,
  loadPipeline: state.loadPipeline,
  exportPipeline: state.exportPipeline,
  clearPipeline: state.clearPipeline,
});

export const PipelineUI = () => {
    const reactFlowWrapper = useRef(null);
    const [reactFlowInstance, setReactFlowInstance] = useState(null);
    const [contextMenu, setContextMenu] = useState(null);
    const [selectedNodeId, setSelectedNodeIdLocal] = useState(null);
    const fileInputRef = useRef(null);
    
    const {
      nodes,
      edges,
      getNodeID,
      addNode,
      removeNode,
      duplicateNode,
      onNodesChange,
      onEdgesChange,
      onConnect,
      setSelectedNode,
      undo,
      redo,
      savePipeline,
      loadPipeline,
      exportPipeline,
    } = useStore(selector, shallow);

    // Keyboard shortcuts
    useEffect(() => {
      const handleKeyDown = (e) => {
        // Ctrl+Z: Undo
        if ((e.ctrlKey || e.metaKey) && e.key === 'z' && !e.shiftKey) {
          e.preventDefault();
          undo();
        }
        // Ctrl+Shift+Z or Ctrl+Y: Redo
        if ((e.ctrlKey || e.metaKey) && (e.key === 'y' || (e.key === 'z' && e.shiftKey))) {
          e.preventDefault();
          redo();
        }
        // Delete key only (not Backspace, which interferes with text editing)
        if (e.key === 'Delete' && selectedNodeId) {
          e.preventDefault();
          removeNode(selectedNodeId);
          setSelectedNode(null);
          setSelectedNodeIdLocal(null);
        }
        // Ctrl+S: Save
        if ((e.ctrlKey || e.metaKey) && e.key === 's') {
          e.preventDefault();
          savePipeline();
        }
        // Escape: Clear selection
        if (e.key === 'Escape') {
          setSelectedNode(null);
          setSelectedNodeIdLocal(null);
          setContextMenu(null);
        }
      };
      document.addEventListener('keydown', handleKeyDown);
      return () => document.removeEventListener('keydown', handleKeyDown);
    }, [selectedNodeId, undo, redo, removeNode, savePipeline, setSelectedNode]);

    const getInitNodeData = (nodeID, type) => {
      let nodeData = { id: nodeID, nodeType: `${type}` };
      return nodeData;
    }

    const onDrop = useCallback(
        (event) => {
          event.preventDefault();
    
          const reactFlowBounds = reactFlowWrapper.current.getBoundingClientRect();
          if (event?.dataTransfer?.getData('application/reactflow')) {
            const appData = JSON.parse(event.dataTransfer.getData('application/reactflow'));
            const type = appData?.nodeType;
      
            if (typeof type === 'undefined' || !type) {
              return;
            }
      
            const position = reactFlowInstance.project({
              x: event.clientX - reactFlowBounds.left,
              y: event.clientY - reactFlowBounds.top,
            });

            const nodeID = getNodeID(type);
            const newNode = {
              id: nodeID,
              type,
              position,
              data: getInitNodeData(nodeID, type),
            };
      
            addNode(newNode);
          }
        },
        [reactFlowInstance, getNodeID, addNode]
    );

    const onDragOver = useCallback((event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
    }, []);

    // Handle node click: select it
    const onNodeClick = useCallback((event, node) => {
      setSelectedNode(node.id);
      setSelectedNodeIdLocal(node.id);
    }, [setSelectedNode]);

    // Handle canvas click: deselect
    const onPaneClick = useCallback(() => {
      setSelectedNode(null);
      setSelectedNodeIdLocal(null);
      setContextMenu(null);
    }, [setSelectedNode]);

    // Handle right-click on nodes
    const onNodeContextMenu = useCallback((event, node) => {
      event.preventDefault();
      setSelectedNode(node.id);
      setSelectedNodeIdLocal(node.id);
      setContextMenu({ x: event.clientX, y: event.clientY, nodeId: node.id });
    }, [setSelectedNode]);

    // Handle import file
    const handleImport = useCallback((e) => {
      const file = e.target.files[0];
      if (file) {
        const { importPipeline } = useStore.getState();
        importPipeline(file).catch(err => alert('Failed to import: ' + err.message));
      }
    }, []);

    // Edge styles
    const defaultEdgeOptions = {
      animated: true,
      style: { stroke: '#4A90D9', strokeWidth: 2, strokeDasharray: '0' },
    };

    return (
        <div style={{ display: 'flex', height: 'calc(100vh - 140px)' }}>
          <div ref={reactFlowWrapper} style={{ flex: 1, position: 'relative' }}>
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                onDrop={onDrop}
                onDragOver={onDragOver}
                onInit={setReactFlowInstance}
                nodeTypes={nodeTypes}
                proOptions={proOptions}
                snapGrid={[gridSize, gridSize]}
                connectionLineType='smoothstep'
                defaultEdgeOptions={defaultEdgeOptions}
                onNodeClick={onNodeClick}
                onPaneClick={onPaneClick}
                onNodeContextMenu={onNodeContextMenu}
                selectionMode={SelectionMode.Partial}
                fitView
                deleteKeyCode={['Delete']}
                multiSelectionKeyCode="Shift"
                selectionKeyCode="Shift"
            >
                <Background color="#e2e8f0" gap={gridSize} variant="dots" />
                <Controls showInteractive={false} position="bottom-left" />
                <MiniMap
                  nodeColor={(n) => {
                    const colorMap = {
                      customInput: '#4A90D9',
                      llm: '#9B59B6',
                      customOutput: '#27AE60',
                      text: '#E67E22',
                      fileOutput: '#2ECC71',
                      math: '#E74C3C',
                      filter: '#1ABC9C',
                      merge: '#F39C12',
                      api: '#34495E',
                    };
                    return colorMap[n.type] || '#718096';
                  }}
                  maskColor="rgba(0,0,0,0.08)"
                  style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: '8px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                  }}
                  position="top-right"
                />
            </ReactFlow>

            {/* Status bar */}
            <div style={{
              position: 'absolute',
              bottom: '8px',
              right: '8px',
              background: 'rgba(255,255,255,0.9)',
              backdropFilter: 'blur(8px)',
              padding: '6px 12px',
              borderRadius: '6px',
              border: '1px solid #e2e8f0',
              fontSize: '11px',
              color: '#718096',
              fontFamily: "'Fira Code', monospace",
              zIndex: 5,
            }}>
              {nodes.length} node{nodes.length !== 1 ? 's' : ''} · {edges.length} edge{edges.length !== 1 ? 's' : ''}
            </div>
          </div>

          {/* Node Inspector Panel */}
          <NodeInspector />

          {/* Context Menu */}
          {contextMenu && (
            <ContextMenu
              x={contextMenu.x}
              y={contextMenu.y}
              nodeId={contextMenu.nodeId}
              onClose={() => setContextMenu(null)}
              onDuplicate={duplicateNode}
              onDelete={(id) => { removeNode(id); setSelectedNode(null); setSelectedNodeIdLocal(null); }}
              onCopy={(id) => navigator.clipboard.writeText(id)}
            />
          )}

          {/* Hidden import file input */}
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleImport}
            accept=".json"
            style={{ display: 'none' }}
          />
        </div>
    )
}