// textNode.js
// Advanced implementation with:
// - Auto-resizing width/height based on content (Part 3)
// - Dynamic variable handle generation for {{ variable }} patterns (Part 3)

import { useState, useEffect, useRef, useCallback } from 'react';
import { Position } from 'reactflow';
import { BaseNode, createHandle } from './BaseNode';

/**
 * Extract valid JavaScript variable names from {{ variable }} patterns
 */
const extractVariables = (text) => {
  const regex = /\{\{\s*([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\}\}/g;
  const variables = [];
  let match;
  while ((match = regex.exec(text)) !== null) {
    if (!variables.includes(match[1])) {
      variables.push(match[1]);
    }
  }
  return variables;
};

export const TextNode = ({ id, data }) => {
  const [currText, setCurrText] = useState(data?.text || '{{input}}');
  const [dimensions, setDimensions] = useState({ width: 200, height: 80 });
  const [variables, setVariables] = useState([]);
  const textareaRef = useRef(null);
  const measureRef = useRef(null);

  // Extract variables when text changes
  useEffect(() => {
    const extracted = extractVariables(currText);
    setVariables(extracted);
  }, [currText]);

  // Auto-resize: measure text dimensions and update node size
  useEffect(() => {
    if (measureRef.current) {
      // Measure text
      measureRef.current.textContent = currText || '';
      const textWidth = measureRef.current.scrollWidth;
      const textHeight = measureRef.current.scrollHeight;

      // Calculate node dimensions with padding
      const lineCount = (currText.match(/\n/g) || []).length + 1;
      const newWidth = Math.max(200, Math.min(textWidth + 40, 400));
      const newHeight = Math.max(80, Math.min(textHeight + 80, 300));

      setDimensions({
        width: newWidth,
        height: Math.max(newHeight, lineCount * 20 + 80),
      });
    }
  }, [currText]);

  const handleTextChange = useCallback((e) => {
    setCurrText(e.target.value);
  }, []);

  // Dynamic handles: one per extracted variable (on left side)
  // + one output handle on right side
  const handles = [
    ...variables.map((varName) =>
      createHandle(`${id}-var-${varName}`, {
        position: Position.Left,
        label: varName,
      })
    ),
    createHandle(`${id}-output`, { position: Position.Right, label: 'Output' }),
  ];

  return (
    <BaseNode
      id={id}
      data={data}
      label="Text"
      handles={handles}
      headerColor="#E67E22"
      width={dimensions.width}
      height={dimensions.height}
      resizable={true}
    >
      {/* Hidden measurement element */}
      <div
        ref={measureRef}
        style={{
          position: 'absolute',
          visibility: 'hidden',
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          fontFamily: "'Fira Code', 'Courier New', monospace",
          fontSize: '12px',
          lineHeight: '1.5',
          maxWidth: '360px',
          padding: '4px 8px',
        }}
      />

      <label style={{ display: 'flex', flexDirection: 'column', gap: '4px', fontSize: '11px', color: '#4a5568' }}>
        Text:
        <textarea
          ref={textareaRef}
          value={currText}
          onChange={handleTextChange}
          rows={Math.max(2, Math.min((currText.match(/\n/g) || []).length + 2, 8))}
          style={{
            border: '1px solid #e2e8f0',
            borderRadius: '6px',
            padding: '6px 8px',
            fontSize: '12px',
            fontFamily: "'Fira Code', 'Courier New', monospace",
            outline: 'none',
            background: '#f8fafc',
            resize: 'none',
            width: '100%',
            boxSizing: 'border-box',
            lineHeight: '1.5',
            transition: 'border-color 0.15s ease',
            minHeight: '40px',
          }}
          onFocus={(e) => {
            e.target.style.borderColor = '#E67E22';
            e.target.style.boxShadow = '0 0 0 2px rgba(230,126,34,0.15)';
          }}
          onBlur={(e) => {
            e.target.style.borderColor = '#e2e8f0';
            e.target.style.boxShadow = 'none';
          }}
          placeholder="Enter text with {{ variables }}..."
        />
      </label>

      {/* Show extracted variables */}
      {variables.length > 0 && (
        <div style={{ fontSize: '10px', color: '#718096', display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
          {variables.map((v) => (
            <span
              key={v}
              style={{
                background: '#FFF3E0',
                color: '#E67E22',
                padding: '1px 6px',
                borderRadius: '4px',
                fontWeight: 500,
              }}
            >
              {v}
            </span>
          ))}
        </div>
      )}
    </BaseNode>
  );
};