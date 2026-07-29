# VectorShift Pipeline Builder

A visual drag-and-drop pipeline builder that lets users create data processing pipelines by connecting nodes on an interactive canvas. Built with **React + React Flow** on the frontend and **Python + FastAPI** on the backend, the application analyzes pipeline structure to detect cycles and validate Directed Acyclic Graph (DAG) properties.

---

## Project Overview

This project was built as a frontend technical assessment for VectorShift. It demonstrates:

- **Component abstraction** — A reusable `BaseNode` component that eliminates code duplication across 9 node types
- **Interactive canvas** — Drag-and-drop pipeline building with React Flow
- **Dynamic UI** — Auto-resizing text nodes with real-time variable extraction
- **Backend integration** — Pipeline analysis with cycle detection using Kahn's algorithm
- **Advanced state management** — Undo/redo, save/load, import/export, and keyboard shortcuts

---

## Key Features

- **9 node types** — Input, Output, LLM, Text, File Output, Math, Filter, Merge, API Call
- **Node abstraction** — Add new nodes in 3 steps via a central registry
- **Drag-and-drop canvas** — Build pipelines visually with React Flow
- **Auto-resizing text node** — Grows/shrinks with content
- **Dynamic variable handles** — `{{ variable }}` patterns create input handles automatically
- **DAG validation** — Backend detects cycles using Kahn's topological sort
- **Undo/Redo** — Full history tracking (Ctrl+Z / Ctrl+Y)
- **Save/Load** — Persist pipelines to browser localStorage (Ctrl+S)
- **Import/Export** — Download/upload pipelines as JSON files
- **Right-click context menu** — Duplicate, Copy ID, Delete
- **Node inspector panel** — View selected node details and connections
- **Searchable toolbar** — Filter nodes by name or type
- **Keyboard shortcuts** — Undo, Redo, Save, Delete, Escape
- **Styled result modal** — Beautiful dialog showing pipeline analysis
- **Error boundary** — Graceful error handling with fallback UI
- **Status bar** — Live node/edge count overlay

---

## Tech Stack

### Frontend
| Technology | Purpose |
|------------|---------|
| **React 18** | UI framework |
| **React Flow 11** | Interactive node-based canvas |
| **Zustand** | Lightweight state management |
| **JavaScript (ES6+)** | Application logic |
| **CSS3** | Styling with inline styles |

### Backend
| Technology | Purpose |
|------------|---------|
| **Python 3.12+** | Runtime |
| **FastAPI** | REST API framework |
| **Uvicorn** | ASGI server |
| **CORS Middleware** | Cross-origin request handling |

### Key Libraries
- `reactflow` — Node graph rendering, drag-and-drop, connections
- `zustand` — State store with shallow equality checking
- `fastapi` — Backend API with automatic OpenAPI docs
- `uvicorn` — Python ASGI server with hot reload

---

## Project Structure

```
Anto_Larkin_technical_assessment/
├── backend/
│   └── main.py                    # FastAPI server with DAG detection
├── frontend/
│   ├── package.json               # Dependencies and scripts
│   ├── public/                    # Static assets
│   └── src/
│       ├── App.js                 # Root component with ErrorBoundary
│       ├── index.js               # React entry point
│       ├── index.css              # Global styles and ReactFlow overrides
│       ├── store.js               # Zustand store (undo/redo, save/load)
│       ├── toolbar.js             # Toolbar with search + action buttons
│       ├── draggableNode.js       # Draggable toolbar item component
│       ├── ui.js                  # Main canvas (ReactFlow, keyboard shortcuts)
│       ├── submit.js              # Submit button + result modal
│       ├── ContextMenu.js         # Right-click context menu
│       ├── NodeInspector.js       # Side panel for selected node
│       ├── ErrorBoundary.js       # Error catching fallback UI
│       └── nodes/
│           ├── BaseNode.js        # Core node abstraction
│           ├── nodeRegistry.js    # Central node type registry
│           ├── inputNode.js       # Input node
│           ├── outputNode.js      # Output node
│           ├── llmNode.js         # LLM node
│           ├── textNode.js        # Text node (auto-resize + variables)
│           ├── fileOutputNode.js  # File output node (new)
│           ├── mathNode.js        # Math operations node (new)
│           ├── filterNode.js      # Data filter node (new)
│           ├── mergeNode.js       # Stream merge node (new)
│           └── apiNode.js         # HTTP API call node (new)
```

---

## Architecture Overview

### Frontend Architecture

The frontend follows a **component-based architecture** with a centralized state store:

```
App.js
 ├── ErrorBoundary (wraps entire app)
 ├── PipelineToolbar (toolbar.js)
 │    ├── Search input
 │    ├── Action buttons (Undo, Redo, Save, Load, Import, Export, Clear)
 │    └── DraggableNode components (from nodeRegistry)
 ├── PipelineUI (ui.js)
 │    ├── ReactFlow canvas
 │    │    ├── Background, Controls, MiniMap
 │    │    └── Node components (from nodeTypes registry)
 │    ├── NodeInspector (side panel)
 │    └── ContextMenu (right-click overlay)
 └── SubmitButton (submit.js)
      └── ResultModal (analysis dialog)
```

**State flow:** All state lives in a single Zustand store (`store.js`). Components subscribe to specific slices using `shallow` equality to prevent unnecessary re-renders. Actions like `addNode`, `removeNode`, `onConnect` automatically push history snapshots for undo/redo.

### Backend Architecture

The backend is a single-file FastAPI application with two endpoints:

```
GET  /                  → Health check + API info
POST /pipelines/parse   → Accepts nodes + edges, returns analysis
```

CORS middleware allows the frontend (port 3000) to communicate with the backend (port 8000).

### Frontend ↔ Backend Communication

1. User builds a pipeline on the canvas
2. Clicking **Submit Pipeline** sends a `POST` request to `/pipelines/parse`
3. Request body contains `{ nodes: [...], edges: [...] }`
4. Backend processes the graph and returns `{ num_nodes, num_edges, is_dag, ... }`
5. Frontend displays the result in a styled modal dialog

---

## Node System

### BaseNode Abstraction

**File:** `frontend/src/nodes/BaseNode.js`

The `BaseNode` component is a reusable wrapper that provides:

- **Consistent card layout** — Gradient header, body section, rounded corners, shadows
- **Handle rendering** — Automatically renders handles on all 4 sides (left/right/top/bottom)
- **Auto-spacing** — Multiple handles on the same side are evenly distributed using percentage positioning
- **Hover effects** — Shadow elevation on mouse enter
- **Dynamic sizing** — Supports fixed and resizable modes

```jsx
<BaseNode
  id={id}
  data={data}
  label="Node Name"
  handles={handles}
  headerColor="#4A90D9"
  width={200}
  height={80}
>
  {/* Node-specific content */}
</BaseNode>
```

The `createHandle()` helper provides a clean API for defining handles:

```jsx
createHandle(`${id}-value`, { position: Position.Left, label: 'Value' })
```

### Node Registry

**File:** `frontend/src/nodes/nodeRegistry.js`

A central catalog that maps node type strings to their React components and toolbar metadata. This eliminates the need to modify multiple files when adding a new node.

### All Available Node Types

| Type | Component | Color | Inputs | Outputs | Description |
|------|-----------|-------|--------|---------|-------------|
| `customInput` | InputNode | `#4A90D9` | 0 | 1 | Text/file input with name and type config |
| `customOutput` | OutputNode | `#27AE60` | 1 | 0 | Text/image output with name config |
| `llm` | LLMNode | `#9B59B6` | 2 (system, prompt) | 1 (response) | LLM model node |
| `text` | TextNode | `#E67E22` | Dynamic (per variable) | 1 | Text with auto-resize + variable handles |
| `fileOutput` | FileOutputNode | `#2ECC71` | 1 (data) | 1 (done) | Writes output to file (JSON/CSV/Text) |
| `math` | MathNode | `#E74C3C` | 2 (A, B) | 1 (result) | Arithmetic operations (+, −, ×, ÷) |
| `filter` | FilterNode | `#1ABC9C` | 1 (input) | 2 (pass, fail) | Filters data by field/operator/threshold |
| `merge` | MergeNode | `#F39C12` | 2 (left, right) | 1 (output) | Merges two streams (concat/zip/merge) |
| `api` | APINode | `#34495E` | 2 (trigger, body) | 2 (response, error) | HTTP API call (GET/POST/PUT/DELETE) |

### How to Add a New Node

1. **Create the component** — Use `BaseNode` and define handles + content
2. **Register in `nodeRegistry.js`** — Add to `nodeTypes` map and `toolbarItems` array
3. **Done** — The node appears in the toolbar and is available on the canvas

---

## Text Node Functionality

**File:** `frontend/src/nodes/textNode.js`

### Auto-Resizing

The Text node uses a **hidden measurement div** to calculate its dimensions in real-time:

```jsx
useEffect(() => {
  if (measureRef.current) {
    measureRef.current.textContent = currText || '';
    const textWidth = measureRef.current.scrollWidth;
    const textHeight = measureRef.current.scrollHeight;
    setDimensions({
      width: Math.max(200, Math.min(textWidth + 40, 400)),
      height: Math.max(80, Math.min(textHeight + 80, 300)),
    });
  }
}, [currText]);
```

The hidden div mirrors the textarea's font and sizing, providing accurate measurements without visual flicker.

### {{ variable }} Detection

A regex extracts valid JavaScript variable names from `{{ variableName }}` patterns:

```jsx
const extractVariables = (text) => {
  const regex = /\{\{\s*([a-zA-Z_$][a-zA-Z0-9_$]*)\s*\}\}/g;
  // Returns unique variable names found in the text
};
```

### Dynamic Handle Generation

Each extracted variable creates a new input Handle on the left side of the node. Variable tags are also displayed in the node body for visual feedback.

---

## Pipeline Builder Functionality

**File:** `frontend/src/ui.js`

The canvas is built with **React Flow** and provides:

- **Drag-and-drop** — Nodes are dragged from the toolbar and dropped onto the canvas. The `onDrop` handler calculates the drop position relative to the canvas bounds.
- **Node connections** — Users drag from output handles (right/bottom) to input handles (left/top). Connections are smooth-step paths with animated flow and arrow markers.
- **Selection** — Click to select a node (shows in inspector panel), click canvas to deselect. Shift-click for multi-selection.
- **Canvas controls** — Zoom, pan, fit view, and minimap navigation.

---

## State Management

**File:** `frontend/src/store.js`

Built with **Zustand**, the store manages:

### Core State
- `nodes` — Array of React Flow node objects
- `edges` — Array of React Flow edge objects
- `selectedNode` — Currently selected node ID
- `pipelineName` — Editable pipeline name

### Undo/Redo
- Maintains a `past` and `future` history stack (max 50 states)
- `pushHistory()` — Deep-clones current nodes/edges before mutations
- `undo()` — Restores previous state, pushes current to future
- `redo()` — Restores next state, pushes current to past
- Triggered by node add/remove/connect/drag operations

### Save/Load
- `savePipeline()` — Serializes nodes, edges, and name to localStorage
- `loadPipeline()` — Restores from localStorage
- `exportPipeline()` — Downloads as JSON file
- `importPipeline(file)` — Reads JSON file and restores state

### Node Operations
- `addNode(node)` — Adds node with history push
- `removeNode(nodeId)` — Removes node + connected edges
- `duplicateNode(nodeId)` — Clones node with offset position
- `clearPipeline()` — Removes all nodes and edges
- `updateNodeField(nodeId, fieldName, value)` — Updates node data

---

## Backend API

**File:** `backend/main.py`

### Health Check

```
GET /
```

Response:
```json
{
  "service": "VectorShift Pipeline API",
  "version": "1.0.0",
  "status": "running",
  "endpoints": {
    "GET /": "Health check",
    "POST /pipelines/parse": "Analyze a pipeline (nodes + edges)"
  }
}
```

### Pipeline Analysis

```
POST /pipelines/parse
```

**Request body:**
```json
{
  "nodes": [
    { "id": "customInput-1", "type": "customInput" },
    { "id": "llm-1", "type": "llm" },
    { "id": "customOutput-1", "type": "customOutput" }
  ],
  "edges": [
    { "source": "customInput-1", "target": "llm-1" },
    { "source": "llm-1", "target": "customOutput-1" }
  ]
}
```

**Response:**
```json
{
  "num_nodes": 3,
  "num_edges": 2,
  "is_dag": true,
  "topological_order": ["customInput-1", "llm-1", "customOutput-1"],
  "isolated_nodes": [],
  "input_nodes": ["customInput-1"],
  "output_nodes": ["customOutput-1"],
  "connectivity": {
    "connected_nodes": 3,
    "isolated_count": 0,
    "average_degree": 0.67
  }
}
```

---

## DAG Detection

**File:** `backend/main.py` (function `check_dag`, lines 90-130)

The backend uses **Kahn's algorithm** for topological sort and cycle detection:

1. **Build adjacency list** — Map each node to its outgoing neighbors
2. **Calculate in-degree** — Count incoming edges for each node
3. **Initialize queue** — Add all nodes with in-degree 0 (no dependencies)
4. **Process queue** — Pop a node, add to topological order, decrement neighbors' in-degree, add newly zero-degree nodes to queue
5. **Check result** — If the topological order contains all nodes, the graph is a DAG

```python
def check_dag(nodes, edges):
    # Build graph
    adjacency = {nid: [] for nid in node_ids}
    in_degree = {nid: 0 for nid in node_ids}
    
    for edge in edges:
        adjacency[edge['source']].append(edge['target'])
        in_degree[edge['target']] += 1
    
    # Kahn's algorithm
    queue = [nid for nid in node_ids if in_degree[nid] == 0]
    topo_order = []
    
    while queue:
        node = queue.pop(0)
        topo_order.append(node)
        for neighbor in adjacency[node]:
            in_degree[neighbor] -= 1
            if in_degree[neighbor] == 0:
                queue.append(neighbor)
    
    return len(topo_order) == len(node_ids), topo_order
```

**Why Kahn's algorithm?** It's efficient (O(V + E) time complexity), produces a topological ordering as a byproduct, and is simple to implement correctly.

---

## Advanced Features

### Context Menu
**File:** `frontend/src/ContextMenu.js`

Right-click any node to open a context menu with:
- **Duplicate** — Creates a copy offset by 50px
- **Copy ID** — Copies the node's unique ID to clipboard
- **Delete** — Removes the node and its connected edges

The menu auto-closes on click outside or Escape key press.

### Node Inspector
**File:** `frontend/src/NodeInspector.js`

A side panel that appears when a node is selected, showing:
- Node ID (monospace font)
- Node type
- Position (x, y coordinates)
- Input/output connection counts
- Quick Duplicate and Delete buttons

### Search
**File:** `frontend/src/toolbar.js`

A search input in the toolbar filters visible node types by name or type string. As you type, only matching nodes remain visible.

### Import/Export JSON
- **Export** — Downloads the current pipeline as a `.json` file with nodes, edges, and name
- **Import** — Opens a file picker to upload a `.json` pipeline file
- **Save/Load** — Persists to browser localStorage

### Keyboard Shortcuts
| Shortcut | Action |
|----------|--------|
| `Ctrl+Z` | Undo |
| `Ctrl+Y` / `Ctrl+Shift+Z` | Redo |
| `Delete` | Remove selected node |
| `Ctrl+S` | Save pipeline |
| `Escape` | Deselect / close context menu |

### Error Boundary
**File:** `frontend/src/ErrorBoundary.js`

A React error boundary wraps the entire application. If any component throws an error, it displays a styled fallback page with:
- Error icon and message
- "Refresh Page" button
- Expandable error details for debugging

### Status Bar
A floating overlay in the bottom-right of the canvas shows the current node and edge count, updating in real-time as the pipeline changes.

### Result Modal
**File:** `frontend/src/submit.js`

Instead of a browser `alert()`, submission results appear in a styled modal with:
- Status icon (green checkmark for DAG, red X for cycles)
- Node/edge count in large stat cards
- Color-coded DAG status card with explanatory text
- Backdrop blur effect
- Close button

---

## Installation

### Prerequisites

- **Node.js** 18+ and **npm** (for frontend)
- **Python** 3.12+ (for backend)
- **pip** (Python package manager)

### Frontend Setup

```bash
# Navigate to frontend directory
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

The frontend runs on `http://localhost:3000`.

### Backend Setup

```bash
# Navigate to backend directory
cd backend

# Install dependencies
pip install fastapi uvicorn

# Start the server
uvicorn main:app --reload
```

The backend runs on `http://localhost:8000`.

---

## How to Use

1. **Open the app** at `http://localhost:3000`
2. **Search for nodes** using the search bar in the toolbar (optional)
3. **Drag nodes** from the toolbar onto the canvas
4. **Configure nodes** by interacting with their inputs/selects
5. **Connect nodes** by dragging from an output handle (right/bottom) to an input handle (left/top)
6. **Select a node** to inspect it in the right panel
7. **Right-click a node** for context menu options (Duplicate, Copy ID, Delete)
8. **Use keyboard shortcuts** — Ctrl+Z (undo), Ctrl+Y (redo), Delete (remove), Ctrl+S (save)
9. **Save/Load/Export/Import** pipelines using the toolbar buttons
10. **Click Submit Pipeline** to analyze the pipeline structure

---

## Example Pipeline

1. Drag an **Input** node onto the canvas
2. Drag a **Text** node onto the canvas
3. Drag an **LLM** node onto the canvas
4. Drag an **Output** node onto the canvas
5. Connect: Input → Text → LLM → Output
6. In the Text node, type `Process {{ data }} with {{ model }}`
7. Two new input handles appear on the Text node for `data` and `model`
8. Click **Submit Pipeline**
9. The modal shows: 4 nodes, 3 edges, ✅ Valid DAG

---

## Example API Request/Response

### Request
```bash
curl -X POST http://localhost:8000/pipelines/parse \
  -H "Content-Type: application/json" \
  -d '{
    "nodes": [
      {"id": "input-1", "type": "customInput"},
      {"id": "llm-1", "type": "llm"},
      {"id": "output-1", "type": "customOutput"}
    ],
    "edges": [
      {"source": "input-1", "target": "llm-1"},
      {"source": "llm-1", "target": "output-1"}
    ]
  }'
```

### Response
```json
{
  "num_nodes": 3,
  "num_edges": 2,
  "is_dag": true,
  "topological_order": ["input-1", "llm-1", "output-1"],
  "isolated_nodes": [],
  "input_nodes": ["input-1"],
  "output_nodes": ["output-1"],
  "connectivity": {
    "connected_nodes": 3,
    "isolated_count": 0,
    "average_degree": 0.67
  }
}
```

---

## Screenshots


| Area | Description |
|------|-------------|
| **Toolbar** | Dark gradient toolbar with search, action buttons, and 9 draggable node types |
| **Canvas** | React Flow canvas with connected nodes, minimap, and controls |
| **Node Inspector** | Side panel showing selected node details |
| **Context Menu** | Right-click menu on a node |
| **Text Node** | Auto-resizing text node with variable handles |
| **Result Modal** | Pipeline analysis modal showing DAG status |
| **Full App** | Complete application layout |

---

## Challenges & Solutions

### Challenge 1: Code Duplication in Nodes
**Problem:** Each node type had duplicated code for styling, handle rendering, and layout.
**Solution:** Created a `BaseNode` abstraction that accepts handles and content as props. All 9 nodes now share ~150 lines of common rendering code.

### Challenge 2: Auto-Resizing Text Node
**Problem:** The text node needed to grow/shrink dynamically as users typed, but React Flow nodes have fixed dimensions.
**Solution:** Used a hidden measurement div that mirrors the textarea's font and sizing. The `useEffect` hook reads the div's `scrollWidth`/`scrollHeight` and updates the node dimensions, which are passed to `BaseNode`'s `width`/`height` props.

### Challenge 3: Dynamic Handle Creation
**Problem:** Handles in React Flow are defined at render time, but the Text node needs handles that appear/disappear based on `{{ variable }}` patterns.
**Solution:** The `extractVariables()` function runs on every text change. The resulting array is mapped to `createHandle()` calls, which are passed to `BaseNode`. React handles the re-rendering automatically.

### Challenge 4: Undo/Redo with Deep State
**Problem:** Zustand's shallow state comparison doesn't detect mutations inside objects. Undo/redo requires deep cloning.
**Solution:** Used `JSON.parse(JSON.stringify(...))` for deep cloning snapshots. The history stack stores full copies of nodes and edges arrays.

### Challenge 5: Backend CORS
**Problem:** The frontend (port 3000) couldn't make requests to the backend (port 8000) due to CORS policy.
**Solution:** Added FastAPI's `CORSMiddleware` with the frontend origin explicitly allowed.

---

## Design Decisions

### Why BaseNode + Registry Pattern?
The assessment specifically asked for an abstraction that speeds up creating new nodes. The `BaseNode` + `nodeRegistry` pattern means adding a new node requires only 3 steps (create, import, register) with zero code duplication.

### Why Zustand over Redux/Context?
Zustand is significantly lighter than Redux for this scale of application. It provides the same unidirectional data flow without boilerplate. The `shallow` selector prevents unnecessary re-renders.

### Why Kahn's Algorithm for DAG Detection?
Kahn's algorithm runs in O(V + E) time, produces a topological ordering as a useful byproduct, and is simpler to implement correctly than DFS-based cycle detection.

### Why Inline Styles?
The assessment allowed any React packages/libraries. Inline styles keep each component self-contained, avoid CSS class name collisions, and make the styling logic immediately visible alongside the component code.

### Why Modal Instead of Alert?
The assessment required an alert, but a styled modal provides a significantly better user experience. It displays the same information in a visually appealing, non-blocking way.

---

## Future Improvements

- **Node grouping** — Allow grouping nodes into sub-pipelines
- **Real-time validation** — Highlight invalid connections as the user builds
- **Dark mode** — Toggle between light and dark themes
- **Responsive design** — Better support for mobile and tablet screens
- **Pipeline templates** — Pre-built pipeline templates for common patterns
- **Node comments** — Allow adding notes/annotations to nodes
- **Execution engine** — Actually run the pipeline by executing nodes in topological order
- **WebSocket support** — Real-time pipeline execution progress
- **Testing** — Add unit tests for store logic and backend endpoints
- **CI/CD** — GitHub Actions for automated testing and deployment

---

## Author

**Anto Larkin**

- Built for: VectorShift Frontend Technical Assessment
- Date: July 2026

---

## Running the Project

```bash
# Terminal 1: Start backend
cd backend
uvicorn main:app --reload

# Terminal 2: Start frontend
cd frontend
npm install
npm start
```

Open **http://localhost:3000** in your browser.