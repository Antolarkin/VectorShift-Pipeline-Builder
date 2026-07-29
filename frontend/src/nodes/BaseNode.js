// BaseNode.js
// Abstract base component for all pipeline nodes
// Provides shared styling, Handle rendering, and label infrastructure

import { Handle, Position } from 'reactflow';

/**
 * BaseNode - A reusable node abstraction that eliminates code duplication
 * across all node types. Handles common patterns:
 * - Consistent styling and layout
 * - Handle rendering with configurable positions
 * - Header/body/footer sections
 * - Dynamic width/height support
 */
export const BaseNode = ({
  id,
  data,
  label,
  handles = [],
  width = 200,
  height = 80,
  children,
  style = {},
  headerColor = '#4A90D9',
  resizable = false,
}) => {
  // Group handles by side for rendering
  const leftHandles = handles.filter(h => h.position === Position.Left || h.side === 'left');
  const rightHandles = handles.filter(h => h.position === Position.Right || h.side === 'right');
  const topHandles = handles.filter(h => h.position === Position.Top || h.side === 'top');
  const bottomHandles = handles.filter(h => h.position === Position.Bottom || h.side === 'bottom');

  // Calculate handle spacing for multiple handles on same side
  const getHandleStyle = (handles, index, total) => {
    if (total <= 1) return {};
    const spacing = 100 / (total + 1);
    return { top: `${spacing * (index + 1)}%` };
  };

  return (
    <div
      style={{
        width: resizable ? 'auto' : width,
        minWidth: width,
        height: resizable ? 'auto' : height,
        minHeight: height,
        border: '1.5px solid #2d3748',
        borderRadius: '10px',
        background: '#ffffff',
        boxShadow: '0 4px 12px rgba(0,0,0,0.08), 0 1px 3px rgba(0,0,0,0.06)',
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, sans-serif",
        fontSize: '13px',
        transition: 'box-shadow 0.2s ease',
        overflow: 'hidden',
        ...style,
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.12), 0 2px 6px rgba(0,0,0,0.08)';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08), 0 1px 3px rgba(0,0,0,0.06)';
      }}
    >
      {/* Header */}
      <div
        style={{
          background: `linear-gradient(135deg, ${headerColor}, ${headerColor}dd)`,
          color: '#ffffff',
          padding: '8px 12px',
          fontWeight: 600,
          fontSize: '12px',
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
        }}
      >
        <span style={{
          width: 8,
          height: 8,
          borderRadius: '50%',
          background: 'rgba(255,255,255,0.6)',
          display: 'inline-block',
        }} />
        {label}
      </div>

      {/* Body */}
      <div style={{
        padding: '10px 12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
      }}>
        {children}
      </div>

      {/* Left Handles */}
      {leftHandles.map((h, i) => (
        <Handle
          key={h.id}
          type="target"
          position={Position.Left}
          id={h.id}
          style={{
            width: 10,
            height: 10,
            background: '#4A90D9',
            border: '2px solid #ffffff',
            boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
            ...getHandleStyle(leftHandles, i, leftHandles.length),
            ...(h.style || {}),
          }}
          title={h.label || ''}
        />
      ))}

      {/* Right Handles */}
      {rightHandles.map((h, i) => (
        <Handle
          key={h.id}
          type="source"
          position={Position.Right}
          id={h.id}
          style={{
            width: 10,
            height: 10,
            background: '#E2E8F0',
            border: '2px solid #4A90D9',
            boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
            ...getHandleStyle(rightHandles, i, rightHandles.length),
            ...(h.style || {}),
          }}
          title={h.label || ''}
        />
      ))}

      {/* Top Handles */}
      {topHandles.map((h, i) => (
        <Handle
          key={h.id}
          type="target"
          position={Position.Top}
          id={h.id}
          style={{
            width: 10,
            height: 10,
            background: '#4A90D9',
            border: '2px solid #ffffff',
            boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
            ...(h.style || {}),
          }}
          title={h.label || ''}
        />
      ))}

      {/* Bottom Handles */}
      {bottomHandles.map((h, i) => (
        <Handle
          key={h.id}
          type="source"
          position={Position.Bottom}
          id={h.id}
          style={{
            width: 10,
            height: 10,
            background: '#E2E8F0',
            border: '2px solid #4A90D9',
            boxShadow: '0 1px 3px rgba(0,0,0,0.2)',
            ...(h.style || {}),
          }}
          title={h.label || ''}
        />
      ))}
    </div>
  );
};

/**
 * Helper to create handle configs with a consistent API
 */
export const createHandle = (id, { position = Position.Left, label = '', style = {}, type } = {}) => ({
  id,
  position,
  label,
  style,
  type,
});