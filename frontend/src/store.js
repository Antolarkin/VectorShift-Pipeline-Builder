// store.js - Enhanced with undo/redo, save/load, and clipboard

import { create } from "zustand";
import {
    addEdge,
    applyNodeChanges,
    applyEdgeChanges,
    MarkerType,
  } from 'reactflow';

const MAX_HISTORY = 50;

export const useStore = create((set, get) => ({
    nodes: [],
    edges: [],
    selectedNode: null,
    past: [],
    future: [],
    searchQuery: '',
    pipelineName: 'Untitled Pipeline',

    // Push state to history for undo
    pushHistory: () => {
      const { nodes, edges, past } = get();
      const snapshot = { nodes: JSON.parse(JSON.stringify(nodes)), edges: JSON.parse(JSON.stringify(edges)) };
      const newPast = [...past.slice(-MAX_HISTORY + 1), snapshot];
      set({ past: newPast, future: [] });
    },

    // Undo
    undo: () => {
      const { past, nodes, edges } = get();
      if (past.length === 0) return;
      const current = { nodes: JSON.parse(JSON.stringify(nodes)), edges: JSON.parse(JSON.stringify(edges)) };
      const previous = past[past.length - 1];
      set({
        nodes: previous.nodes,
        edges: previous.edges,
        past: past.slice(0, -1),
        future: [current, ...get().future],
      });
    },

    // Redo
    redo: () => {
      const { future, nodes, edges } = get();
      if (future.length === 0) return;
      const current = { nodes: JSON.parse(JSON.stringify(nodes)), edges: JSON.parse(JSON.stringify(edges)) };
      const next = future[0];
      set({
        nodes: next.nodes,
        edges: next.edges,
        future: future.slice(1),
        past: [...get().past, current],
      });
    },

    // Save pipeline to localStorage
    savePipeline: () => {
      const { nodes, edges, pipelineName } = get();
      const data = { nodes, edges, pipelineName, savedAt: new Date().toISOString() };
      localStorage.setItem('vs-pipeline', JSON.stringify(data));
      return true;
    },

    // Load pipeline from localStorage
    loadPipeline: () => {
      const data = localStorage.getItem('vs-pipeline');
      if (!data) return false;
      try {
        const parsed = JSON.parse(data);
        set({ nodes: parsed.nodes || [], edges: parsed.edges || [], pipelineName: parsed.pipelineName || 'Untitled Pipeline' });
        return true;
      } catch {
        return false;
      }
    },

    // Export pipeline as JSON file
    exportPipeline: () => {
      const { nodes, edges, pipelineName } = get();
      const data = { nodes, edges, pipelineName, exportedAt: new Date().toISOString() };
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${pipelineName.replace(/\s+/g, '_')}.json`;
      a.click();
      URL.revokeObjectURL(url);
    },

    // Import pipeline from JSON file
    importPipeline: (file) => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          try {
            const data = JSON.parse(e.target.result);
            if (data.nodes && data.edges) {
              set({ nodes: data.nodes, edges: data.edges, pipelineName: data.pipelineName || 'Imported Pipeline' });
              resolve(true);
            } else {
              reject(new Error('Invalid pipeline file'));
            }
          } catch (err) {
            reject(err);
          }
        };
        reader.readAsText(file);
      });
    },

    setPipelineName: (name) => set({ pipelineName: name }),
    setSearchQuery: (query) => set({ searchQuery: query }),
    setSelectedNode: (nodeId) => set({ selectedNode: nodeId }),

    getNodeID: (type) => {
        const newIDs = {...get().nodeIDs};
        if (newIDs[type] === undefined) {
            newIDs[type] = 0;
        }
        newIDs[type] += 1;
        set({nodeIDs: newIDs});
        return `${type}-${newIDs[type]}`;
    },
    addNode: (node) => {
        get().pushHistory();
        set({
            nodes: [...get().nodes, node]
        });
    },
    removeNode: (nodeId) => {
        get().pushHistory();
        set({
            nodes: get().nodes.filter(n => n.id !== nodeId),
            edges: get().edges.filter(e => e.source !== nodeId && e.target !== nodeId),
        });
    },
    duplicateNode: (nodeId) => {
        const node = get().nodes.find(n => n.id === nodeId);
        if (!node) return;
        get().pushHistory();
        const newId = `${node.type}-${Date.now()}`;
        const newNode = {
          ...JSON.parse(JSON.stringify(node)),
          id: newId,
          position: { x: node.position.x + 50, y: node.position.y + 50 },
          data: { ...node.data, id: newId },
        };
        set({ nodes: [...get().nodes, newNode] });
    },
    clearPipeline: () => {
        get().pushHistory();
        set({ nodes: [], edges: [] });
    },
    onNodesChange: (changes) => {
      // Check if this is a drag/position change that should be history-tracked
      const hasDrag = changes.some(c => c.type === 'position' && c.dragging === false);
      if (hasDrag) get().pushHistory();
      set({
        nodes: applyNodeChanges(changes, get().nodes),
      });
    },
    onEdgesChange: (changes) => {
      const hasRemove = changes.some(c => c.type === 'remove');
      if (hasRemove) get().pushHistory();
      set({
        edges: applyEdgeChanges(changes, get().edges),
      });
    },
    onConnect: (connection) => {
      get().pushHistory();
      set({
        edges: addEdge({...connection, type: 'smoothstep', animated: true, markerEnd: {type: MarkerType.Arrow, height: '20px', width: '20px'}}, get().edges),
      });
    },
    updateNodeField: (nodeId, fieldName, fieldValue) => {
      set({
        nodes: get().nodes.map((node) => {
          if (node.id === nodeId) {
            node.data = { ...node.data, [fieldName]: fieldValue };
          }
          return node;
        }),
      });
    },
  }));