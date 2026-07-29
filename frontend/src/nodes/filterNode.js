// filterNode.js
// A node that filters data based on a condition

import { useState } from 'react';
import { Position } from 'reactflow';
import { BaseNode, createHandle } from './BaseNode';

export const FilterNode = ({ id, data }) => {
  const [field, setField] = useState(data?.field || 'value');
  const [operator, setOperator] = useState(data?.operator || 'gt');
  const [threshold, setThreshold] = useState(data?.threshold || '0');

  const handles = [
    createHandle(`${id}-input`, { position: Position.Left, label: 'Input' }),
    createHandle(`${id}-pass`, { position: Position.Right, label: 'Pass' }),
    createHandle(`${id}-fail`, { position: Position.Bottom, label: 'Fail' }),
  ];

  return (
    <BaseNode
      id={id}
      data={data}
      label="Filter"
      handles={handles}
      headerColor="#1ABC9C"
      height={130}
    >
      <label style={{ display: 'flex', flexDirection: 'column', gap: '3px', fontSize: '11px', color: '#4a5568' }}>
        Field:
        <input
          type="text"
          value={field}
          onChange={(e) => setField(e.target.value)}
          style={inputStyle}
        />
      </label>
      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: '3px', fontSize: '11px', color: '#4a5568', flex: 1 }}>
          Op:
          <select value={operator} onChange={(e) => setOperator(e.target.value)} style={selectStyle}>
            <option value="gt">greater than</option>
            <option value="lt">less than</option>
            <option value="eq">=</option>
            <option value="ne">≠</option>
          </select>
        </label>
        <label style={{ display: 'flex', flexDirection: 'column', gap: '3px', fontSize: '11px', color: '#4a5568', flex: 1 }}>
          Value:
          <input
            type="text"
            value={threshold}
            onChange={(e) => setThreshold(e.target.value)}
            style={inputStyle}
          />
        </label>
      </div>
    </BaseNode>
  );
};

const inputStyle = {
  border: '1px solid #e2e8f0',
  borderRadius: '6px',
  padding: '4px 8px',
  fontSize: '12px',
  outline: 'none',
  background: '#f8fafc',
  transition: 'border-color 0.15s ease',
};

const selectStyle = {
  ...inputStyle,
  cursor: 'pointer',
};