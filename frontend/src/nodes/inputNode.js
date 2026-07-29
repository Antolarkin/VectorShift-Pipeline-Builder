// inputNode.js
// Refactored to use BaseNode abstraction

import { useState } from 'react';
import { Position } from 'reactflow';
import { BaseNode, createHandle } from './BaseNode';

export const InputNode = ({ id, data }) => {
  const [currName, setCurrName] = useState(data?.inputName || id.replace('customInput-', 'input_'));
  const [inputType, setInputType] = useState(data.inputType || 'Text');

  const handles = [
    createHandle(`${id}-value`, { position: Position.Right, label: 'Value' }),
  ];

  return (
    <BaseNode
      id={id}
      data={data}
      label="Input"
      handles={handles}
      headerColor="#4A90D9"
    >
      <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '11px', color: '#4a5568' }}>
        Name:
        <input
          type="text"
          value={currName}
          onChange={(e) => setCurrName(e.target.value)}
          style={inputStyle}
        />
      </label>
      <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '11px', color: '#4a5568' }}>
        Type:
        <select value={inputType} onChange={(e) => setInputType(e.target.value)} style={selectStyle}>
          <option value="Text">Text</option>
          <option value="File">File</option>
        </select>
      </label>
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