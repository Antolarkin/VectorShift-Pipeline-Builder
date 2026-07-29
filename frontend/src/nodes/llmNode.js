// llmNode.js
// Refactored to use BaseNode abstraction

import { Position } from 'reactflow';
import { BaseNode, createHandle } from './BaseNode';

export const LLMNode = ({ id, data }) => {
  const handles = [
    createHandle(`${id}-system`, { position: Position.Left, label: 'System' }),
    createHandle(`${id}-prompt`, { position: Position.Left, label: 'Prompt' }),
    createHandle(`${id}-response`, { position: Position.Right, label: 'Response' }),
  ];

  return (
    <BaseNode
      id={id}
      data={data}
      label="LLM"
      handles={handles}
      headerColor="#9B59B6"
      height={100}
    >
      <div style={{ fontSize: '11px', color: '#718096' }}>
        This is a Large Language Model node.
      </div>
      <div style={{ fontSize: '11px', color: '#4a5568' }}>
        Model: gpt-4
      </div>
    </BaseNode>
  );
};