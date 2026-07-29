// mergeNode.js
// A node that merges two data streams into one

import { useState } from 'react';
import { Position } from 'reactflow';
import { BaseNode, createHandle } from './BaseNode';

export const MergeNode = ({ id, data }) => {
  const [strategy, setStrategy] = useState(data?.strategy || 'concat');

  const handles = [
    createHandle(`${id}-left`, { position: Position.Left, label: 'Left' }),
    createHandle(`${id}-right`, { position: Position.Top, label: 'Right' }),
    createHandle(`${id}-output`, { position: Position.Right, label: 'Output' }),
  ];

  return (
    <BaseNode
      id={id}
      data={data}
      label="Merge"
      handles={handles}
      headerColor="#F39C12"
      height={100}
    >
      <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '11px', color: '#4a5568' }}>
        Strategy:
        <select value={strategy} onChange={(e) => setStrategy(e.target.value)} style={selectStyle}>
          <option value="concat">Concatenate</option>
          <option value="zip">Zip</option>
          <option value="merge">Merge</option>
        </select>
      </label>
      <div style={{ fontSize: '10px', color: '#718096', textAlign: 'center' }}>
        Combine {strategy === 'concat' ? '→' : '⇄'} streams
      </div>
    </BaseNode>
  );
};

const selectStyle = {
  border: '1px solid #e2e8f0',
  borderRadius: '6px',
  padding: '4px 8px',
  fontSize: '12px',
  outline: 'none',
  background: '#f8fafc',
  cursor: 'pointer',
  transition: 'border-color 0.15s ease',
};