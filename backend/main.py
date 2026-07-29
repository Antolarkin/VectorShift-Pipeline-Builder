from fastapi import FastAPI, Body
from fastapi.middleware.cors import CORSMiddleware
from typing import List, Dict, Any, Optional

app = FastAPI(
    title="VectorShift Pipeline API",
    description="Backend for pipeline analysis and DAG validation",
    version="1.0.0",
)

# Allow CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get('/')
def read_root():
    return {
        'service': 'VectorShift Pipeline API',
        'version': '1.0.0',
        'status': 'running',
        'endpoints': {
            'GET /': 'Health check',
            'POST /pipelines/parse': 'Analyze a pipeline (nodes + edges)',
        },
    }


@app.post('/pipelines/parse')
def parse_pipeline(
    nodes: List[Dict[str, Any]] = Body(..., description="List of pipeline nodes"),
    edges: List[Dict[str, Any]] = Body(..., description="List of pipeline edges"),
):
    """
    Parse a pipeline and return:
    - num_nodes: total number of nodes
    - num_edges: total number of edges
    - is_dag: whether the graph is a Directed Acyclic Graph
    - topological_order: the topological order if DAG, otherwise None
    - isolated_nodes: nodes with no connections
    - connectivity: statistics about graph connectivity
    """
    num_nodes = len(nodes)
    num_edges = len(edges)
    is_dag, topo_order = check_dag(nodes, edges)

    # Find isolated nodes (no incoming or outgoing edges)
    node_ids = {n['id'] for n in nodes}
    connected = set()
    for edge in edges:
        connected.add(edge.get('source', ''))
        connected.add(edge.get('target', ''))
    isolated = list(node_ids - connected)

    # Calculate in/out degree statistics
    in_degree = {nid: 0 for nid in node_ids}
    out_degree = {nid: 0 for nid in node_ids}
    for edge in edges:
        src = edge.get('source', '')
        tgt = edge.get('target', '')
        if src in node_ids:
            out_degree[src] += 1
        if tgt in node_ids:
            in_degree[tgt] += 1

    inputs = [nid for nid, deg in in_degree.items() if deg == 0]
    outputs = [nid for nid, deg in out_degree.items() if deg == 0]

    return {
        'num_nodes': num_nodes,
        'num_edges': num_edges,
        'is_dag': is_dag,
        'topological_order': topo_order if is_dag else None,
        'isolated_nodes': isolated,
        'input_nodes': inputs,
        'output_nodes': outputs,
        'connectivity': {
            'connected_nodes': len(node_ids) - len(isolated),
            'isolated_count': len(isolated),
            'average_degree': round(sum(in_degree.values()) / max(len(node_ids), 1), 2),
        },
    }


def check_dag(
    nodes: List[Dict[str, Any]], edges: List[Dict[str, Any]]
) -> tuple[bool, Optional[List[str]]]:
    """
    Check if the graph is a DAG using Kahn's algorithm.
    Returns (is_dag, topological_order).
    """
    if not nodes:
        return True, []

    node_ids = {n['id'] for n in nodes}
    adjacency = {nid: [] for nid in node_ids}
    in_degree = {nid: 0 for nid in node_ids}

    for edge in edges:
        src = edge.get('source', '')
        tgt = edge.get('target', '')

        if src not in node_ids or tgt not in node_ids:
            continue

        adjacency[src].append(tgt)
        in_degree[tgt] += 1

    # Kahn's algorithm
    queue = [nid for nid in node_ids if in_degree[nid] == 0]
    topo_order = []

    while queue:
        # Sort for deterministic output
        queue.sort()
        node = queue.pop(0)
        topo_order.append(node)

        for neighbor in adjacency[node]:
            in_degree[neighbor] -= 1
            if in_degree[neighbor] == 0:
                queue.append(neighbor)

    is_dag = len(topo_order) == len(node_ids)
    return is_dag, topo_order if is_dag else None