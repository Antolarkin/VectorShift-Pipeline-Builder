// fileOutputNode.js
// A node that writes output to a file with configurable path and format

import { useState } from 'react';
import { Position } from 'reactflow';
import { BaseNode, createHandle } from './BaseNode';

export const FileOutputNode = ({ id, data }) => {
  const [filePath, setFilePath] = useState(data?.filePath || '/output/result');
  const [fileFormat, setFileFormat] = useState(data?.fileFormat || 'json');

  const handles = [
    createHandle(`${id}-input`, { position: Position.Left, label: 'Data' }),
    createHandle(`${id}-done`, { position: Position.Right, label: 'Done' }),
  ];

  return (
    <BaseNode
      id={id}
      data={data}
      label="File Output"
      handles={handles}
      headerColor="#2ECC71"
    >
      <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '11px', color: '#4a5568' }}>
        Path:
        <input
          type="text"
          value={filePath}
          onChange={(e) => setFilePath(e.target.value)}
          style={inputStyle}
        />
      </label>
      <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '11px', color: '#4a5568' }}>
        Format:
        <select value={fileFormat} onChange={(e) => setFileFormat(e.target.value)} style={selectStyle}>
          <option value="json">JSON</option>
          <option value="csv">CSV</option>
          <option value="txt">Text</option>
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