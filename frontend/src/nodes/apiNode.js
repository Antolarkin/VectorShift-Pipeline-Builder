// apiNode.js
// A node that makes an HTTP API call with configurable endpoint and method

import { useState } from 'react';
import { Position } from 'reactflow';
import { BaseNode, createHandle } from './BaseNode';

export const APINode = ({ id, data }) => {
  const [endpoint, setEndpoint] = useState(data?.endpoint || 'https://api.example.com/data');
  const [method, setMethod] = useState(data?.method || 'GET');

  const handles = [
    createHandle(`${id}-trigger`, { position: Position.Left, label: 'Trigger' }),
    createHandle(`${id}-body`, { position: Position.Left, label: 'Body' }),
    createHandle(`${id}-response`, { position: Position.Right, label: 'Response' }),
    createHandle(`${id}-error`, { position: Position.Bottom, label: 'Error' }),
  ];

  return (
    <BaseNode
      id={id}
      data={data}
      label="API Call"
      handles={handles}
      headerColor="#34495E"
      height={120}
    >
      <label style={{ display: 'flex', flexDirection: 'column', gap: '3px', fontSize: '11px', color: '#4a5568' }}>
        Endpoint:
        <input
          type="text"
          value={endpoint}
          onChange={(e) => setEndpoint(e.target.value)}
          style={inputStyle}
          placeholder="https://..."
        />
      </label>
      <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
        <label style={{ display: 'flex', flexDirection: 'column', gap: '3px', fontSize: '11px', color: '#4a5568', flex: 1 }}>
          Method:
          <select value={method} onChange={(e) => setMethod(e.target.value)} style={selectStyle}>
            <option value="GET">GET</option>
            <option value="POST">POST</option>
            <option value="PUT">PUT</option>
            <option value="DELETE">DELETE</option>
          </select>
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