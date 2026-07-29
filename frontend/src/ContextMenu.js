// ContextMenu.js
// Right-click context menu for nodes with duplicate, delete, copy features

import { useEffect, useRef } from 'react';

const ContextMenu = ({ x, y, nodeId, onClose, onDuplicate, onDelete, onCopy }) => {
  const ref = useRef(null);

  useEffect(() => {
    const handleClick = (e) => {
      if (ref.current && !ref.current.contains(e.target)) {
        onClose();
      }
    };
    document.addEventListener('mousedown', handleClick);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') onClose(); });
    return () => {
      document.removeEventListener('mousedown', handleClick);
    };
  }, [onClose]);

  const items = [
    { label: '🔁 Duplicate', action: () => { onDuplicate(nodeId); onClose(); } },
    { label: '📋 Copy ID', action: () => { navigator.clipboard.writeText(nodeId); onClose(); } },
    { label: '🗑️ Delete', action: () => { onDelete(nodeId); onClose(); }, danger: true },
  ];

  return (
    <div
      ref={ref}
      style={{
        position: 'fixed',
        left: x,
        top: y,
        zIndex: 1000,
        background: '#ffffff',
        border: '1px solid #e2e8f0',
        borderRadius: '8px',
        boxShadow: '0 8px 24px rgba(0,0,0,0.12), 0 2px 8px rgba(0,0,0,0.06)',
        minWidth: '160px',
        padding: '4px',
        fontFamily: "'Inter', sans-serif",
        fontSize: '13px',
      }}
    >
      {items.map((item, i) => (
        <div
          key={i}
          onClick={item.action}
          style={{
            padding: '8px 12px',
            cursor: 'pointer',
            borderRadius: '6px',
            color: item.danger ? '#E53E3E' : '#2d3748',
            transition: 'background 0.1s ease',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
          onMouseEnter={(e) => { e.target.style.background = item.danger ? '#FFF5F5' : '#f7fafc'; }}
          onMouseLeave={(e) => { e.target.style.background = 'transparent'; }}
        >
          {item.label}
        </div>
      ))}
    </div>
  );
};

export default ContextMenu;