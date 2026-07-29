// outputNode.js
// Refactored to use BaseNode abstraction

import { useState } from 'react';
import { Position } from 'reactflow';
import { BaseNode, createHandle } from './BaseNode';

export const OutputNode = ({ id, data }) => {
  const [currName, setCurrName] = useState(data?.outputName || id.replace('customOutput-', 'output_'));
  const [outputType, setOutputType] = useState(data.outputType || 'Text');

  const handles = [
    createHandle(`${id}-value`, { position: Position.Left, label: 'Value' }),
  ];

  return (
    <BaseNode
      id={id}
      data={data}
      label="Output"
      handles={handles}
      headerColor="#27AE60"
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
        <select value={outputType} onChange={(e) => setOutputType(e.target.value)} style={selectStyle}>
          <option value="Text">Text</option>
          <option value="Image">Image</option>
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