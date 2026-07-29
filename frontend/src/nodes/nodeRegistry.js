// nodeRegistry.js
// Central registry for all node types
// Adding a new node = 1) Create the component, 2) Register it here, 3) Add to toolbar

import { InputNode } from './inputNode';
import { LLMNode } from './llmNode';
import { OutputNode } from './outputNode';
import { TextNode } from './textNode';
import { FileOutputNode } from './fileOutputNode';
import { MathNode } from './mathNode';
import { FilterNode } from './filterNode';
import { MergeNode } from './mergeNode';
import { APINode } from './apiNode';

/**
 * Node registry: maps node types → their React components and metadata.
 * New nodes simply need to be imported and added to this map.
 */
export const nodeTypes = {
  customInput: InputNode,
  llm: LLMNode,
  customOutput: OutputNode,
  text: TextNode,
  fileOutput: FileOutputNode,
  math: MathNode,
  filter: FilterNode,
  merge: MergeNode,
  api: APINode,
};

/**
 * Toolbar items: what shows up in the draggable toolbar.
 * Add an entry here to make a node draggable from the toolbar.
 */
export const toolbarItems = [
  { type: 'customInput', label: 'Input', color: '#4A90D9' },
  { type: 'llm', label: 'LLM', color: '#9B59B6' },
  { type: 'customOutput', label: 'Output', color: '#27AE60' },
  { type: 'text', label: 'Text', color: '#E67E22' },
  { type: 'fileOutput', label: 'File Out', color: '#2ECC71' },
  { type: 'math', label: 'Math', color: '#E74C3C' },
  { type: 'filter', label: 'Filter', color: '#1ABC9C' },
  { type: 'merge', label: 'Merge', color: '#F39C12' },
  { type: 'api', label: 'API Call', color: '#34495E' },
];

export default nodeTypes;