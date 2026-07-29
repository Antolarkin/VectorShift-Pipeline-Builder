// mathNode.js
// A node that performs mathematical operations on inputs

import { useState } from 'react';
import { Position } from 'reactflow';
import { BaseNode, createHandle } from './BaseNode';

export const MathNode = ({ id, data }) => {
  const [operation, setOperation] = useState(data?.operation || 'add');

  const handles = [
    createHandle(`${id}-a`, { position: Position.Left, label: 'A' }),
    createHandle(`${id}-b`, { position: Position.Left, label: 'B' }),
    createHandle(`${id}-result`, { position: Position.Right, label: 'Result' }),
  ];

  const opSymbol = { add: '+', subtract: '-', multiply: '×', divide: '÷' };

  return (
    <BaseNode
      id={id}
      data={data}
      label="Math"
      handles={handles}
      headerColor="#E74C3C"
      height={100}
    >
      <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '11px', color: '#4a5568' }}>
        Operation:
        <select value={operation} onChange={(e) => setOperation(e.target.value)} style={selectStyle}>
          <option value="add">Add (+)</option>
          <option value="subtract">Subtract (−)</option>
          <option value="multiply">Multiply (×)</option>
          <option value="divide">Divide (÷)</option>
        </select>
      </label>
      <div style={{ fontSize: '20px', fontWeight: 700, textAlign: 'center', color: '#E74C3C' }}>
        {opSymbol[operation]}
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