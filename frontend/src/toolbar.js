// toolbar.js - Enhanced with action buttons, search, and pipeline management

import { useState, useRef } from 'react';
import { DraggableNode } from './draggableNode';
import { toolbarItems } from './nodes/nodeRegistry';
import { useStore } from './store';

export const PipelineToolbar = () => {
    const [searchQuery, setSearchQuery] = useState('');
    const fileInputRef = useRef(null);
    
    const {
      pipelineName,
      setPipelineName,
      undo,
      redo,
      savePipeline,
      loadPipeline,
      exportPipeline,
      clearPipeline,
    } = useStore();

    const filteredItems = toolbarItems.filter(item =>
      item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.type.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const handleImportClick = () => {
      fileInputRef.current?.click();
    };

    const handleImport = (e) => {
      const file = e.target.files[0];
      if (file) {
        useStore.getState().importPipeline(file)
          .then(() => {})
          .catch(err => alert('Failed to import: ' + err.message));
      }
      e.target.value = '';
    };

    const handleLoad = () => {
      const success = loadPipeline();
      if (!success) alert('No saved pipeline found.');
    };

    const handleClear = () => {
      if (window.confirm('Clear the entire pipeline?')) {
        clearPipeline();
      }
    };

    const ActionButton = ({ label, onClick, title }) => (
      <button
        onClick={onClick}
        title={title}
        style={{
          padding: '4px 10px',
          fontSize: '11px',
          fontWeight: 500,
          color: '#e2e8f0',
          background: 'rgba(255,255,255,0.08)',
          border: '1px solid rgba(255,255,255,0.12)',
          borderRadius: '6px',
          cursor: 'pointer',
          transition: 'background 0.15s ease',
          whiteSpace: 'nowrap',
        }}
        onMouseEnter={(e) => { e.target.style.background = 'rgba(255,255,255,0.15)'; }}
        onMouseLeave={(e) => { e.target.style.background = 'rgba(255,255,255,0.08)'; }}
      >
        {label}
      </button>
    );

    return (
        <div style={{
          padding: '10px 20px',
          background: 'linear-gradient(180deg, #1a1f2e 0%, #1C2536 100%)',
          borderBottom: '1px solid #2d3748',
          fontFamily: "'Inter', sans-serif",
        }}>
            {/* Header Row */}
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '10px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div style={{
                  width: 10,
                  height: 10,
                  borderRadius: '3px',
                  background: 'linear-gradient(135deg, #4A90D9, #9B59B6)',
                }} />
                <input
                  value={pipelineName}
                  onChange={(e) => setPipelineName(e.target.value)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#ffffff',
                    fontSize: '15px',
                    fontWeight: 700,
                    outline: 'none',
                    letterSpacing: '0.3px',
                    width: '250px',
                  }}
                  onFocus={(e) => { e.target.style.background = 'rgba(255,255,255,0.05)'; e.target.style.borderRadius = '4px'; }}
                  onBlur={(e) => { e.target.style.background = 'transparent'; }}
                />
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                <ActionButton label="↩ Undo" onClick={undo} title="Ctrl+Z" />
                <ActionButton label="↪ Redo" onClick={redo} title="Ctrl+Y" />
                <div style={{ width: 1, height: 20, background: 'rgba(255,255,255,0.15)', margin: '0 4px' }} />
                <ActionButton label="💾 Save" onClick={savePipeline} title="Ctrl+S" />
                <ActionButton label="📂 Load" onClick={handleLoad} title="Load from browser" />
                <ActionButton label="📥 Import" onClick={handleImportClick} title="Import JSON" />
                <ActionButton label="📤 Export" onClick={exportPipeline} title="Download JSON" />
                <div style={{ width: 1, height: 20, background: 'rgba(255,255,255,0.15)', margin: '0 4px' }} />
                <ActionButton label="🗑️ Clear" onClick={handleClear} title="Clear all nodes" />
              </div>
            </div>

            {/* Search + Nodes Row */}
            <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
              <input
                type="text"
                placeholder="🔍 Search nodes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  padding: '5px 10px',
                  fontSize: '12px',
                  background: 'rgba(255,255,255,0.08)',
                  border: '1px solid rgba(255,255,255,0.12)',
                  borderRadius: '6px',
                  color: '#e2e8f0',
                  outline: 'none',
                  width: '160px',
                  transition: 'border-color 0.15s ease',
                }}
                onFocus={(e) => { e.target.style.borderColor = '#4A90D9'; }}
                onBlur={(e) => { e.target.style.borderColor = 'rgba(255,255,255,0.12)'; }}
              />
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', flex: 1 }}>
                {filteredItems.map((item) => (
                    <DraggableNode
                      key={item.type}
                      type={item.type}
                      label={item.label}
                      color={item.color}
                    />
                ))}
              </div>
            </div>

            {/* Hidden import input */}
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleImport}
              accept=".json"
              style={{ display: 'none' }}
            />
        </div>
    );
};