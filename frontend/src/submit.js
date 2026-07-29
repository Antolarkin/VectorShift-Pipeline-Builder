// submit.js - Enhanced with modal dialog for results

import { useState } from 'react';
import { useStore } from './store';
import { shallow } from 'zustand/shallow';

const selector = (state) => ({
  nodes: state.nodes,
  edges: state.edges,
});

export const SubmitButton = () => {
  const { nodes, edges } = useStore(selector, shallow);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [showModal, setShowModal] = useState(false);

  const handleSubmit = async () => {
    if (nodes.length === 0) {
      alert('Please add at least one node to your pipeline.');
      return;
    }

    setLoading(true);
    try {
      const response = await fetch('http://localhost:8000/pipelines/parse', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          nodes: nodes.map((n) => ({ id: n.id, type: n.type })),
          edges: edges.map((e) => ({ source: e.source, target: e.target })),
        }),
      });

      if (!response.ok) {
        throw new Error(`Server error: ${response.status}`);
      }

      const data = await response.json();
      setResult(data);
      setShowModal(true);
    } catch (error) {
      console.error('Submit error:', error);
      alert(`❌ Error: ${error.message}\n\nMake sure the backend server is running on port 8000.`);
    } finally {
      setLoading(false);
    }
  };

  const ResultModal = () => {
    if (!result) return null;
    const { num_nodes, num_edges, is_dag, topological_order } = result;
    
    return (
      <div
        style={{
          position: 'fixed',
          top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.4)',
          backdropFilter: 'blur(4px)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 9999,
        }}
        onClick={() => setShowModal(false)}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            background: '#ffffff',
            borderRadius: '16px',
            padding: '28px 32px',
            minWidth: '380px',
            maxWidth: '480px',
            boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
            fontFamily: "'Inter', sans-serif",
          }}
        >
          {/* Header */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <div style={{
              width: 36, height: 36,
              borderRadius: '10px',
              background: is_dag ? 'linear-gradient(135deg, #27AE60, #2ECC71)' : 'linear-gradient(135deg, #E53E3E, #FC8181)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: '18px',
              color: '#fff',
            }}>
              {is_dag ? '✓' : '✗'}
            </div>
            <div>
              <div style={{ fontSize: '16px', fontWeight: 700, color: '#1a202c' }}>
                Pipeline Analysis
              </div>
              <div style={{ fontSize: '12px', color: '#718096' }}>
                {is_dag ? 'Valid DAG — no cycles detected' : 'Cycle detected — not a DAG'}
              </div>
            </div>
          </div>

          {/* Stats Grid */}
          <div style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr',
            gap: '10px',
            marginBottom: '20px',
          }}>
            <StatCard label="Nodes" value={num_nodes} color="#4A90D9" />
            <StatCard label="Edges" value={num_edges} color="#9B59B6" />
          </div>

          {/* DAG Status Bar */}
          <div style={{
            padding: '12px 16px',
            borderRadius: '10px',
            background: is_dag ? '#F0FFF4' : '#FFF5F5',
            border: `1px solid ${is_dag ? '#C6F6D5' : '#FED7D7'}`,
            marginBottom: '16px',
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
          }}>
            <span style={{ fontSize: '20px' }}>{is_dag ? '✅' : '❌'}</span>
            <div>
              <div style={{ fontSize: '13px', fontWeight: 600, color: is_dag ? '#276749' : '#C53030' }}>
                {is_dag ? 'Directed Acyclic Graph' : 'Contains Cycles'}
              </div>
              <div style={{ fontSize: '11px', color: is_dag ? '#48BB78' : '#FC8181' }}>
                {is_dag
                  ? 'Your pipeline has no circular dependencies and can be executed.'
                  : 'Your pipeline has circular dependencies that need to be resolved.'}
              </div>
            </div>
          </div>

          {/* Close Button */}
          <button
            onClick={() => setShowModal(false)}
            style={{
              width: '100%',
              padding: '10px',
              fontSize: '13px',
              fontWeight: 600,
              color: '#ffffff',
              background: 'linear-gradient(135deg, #4A90D9, #357ABD)',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              transition: 'transform 0.15s ease',
            }}
            onMouseEnter={(e) => { e.target.style.transform = 'translateY(-1px)'; }}
            onMouseLeave={(e) => { e.target.style.transform = 'translateY(0)'; }}
          >
            Close
          </button>
        </div>
      </div>
    );
  };

  const StatCard = ({ label, value, color }) => (
    <div style={{
      padding: '16px',
      borderRadius: '10px',
      background: '#f7fafc',
      border: '1px solid #e2e8f0',
      textAlign: 'center',
    }}>
      <div style={{
        fontSize: '28px',
        fontWeight: 700,
        color: color,
        fontFamily: "'Fira Code', monospace",
        lineHeight: 1,
      }}>
        {value}
      </div>
      <div style={{ fontSize: '11px', color: '#a0aec0', marginTop: '4px', fontWeight: 500 }}>
        {label}
      </div>
    </div>
  );

  return (
    <>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '12px 16px',
        background: '#f8fafc',
        borderTop: '1px solid #e2e8f0',
        gap: '12px',
      }}>
        <button
          type="submit"
          onClick={handleSubmit}
          disabled={loading}
          style={{
            padding: '10px 32px',
            fontSize: '14px',
            fontWeight: 600,
            color: '#ffffff',
            background: loading
              ? '#a0aec0'
              : 'linear-gradient(135deg, #4A90D9, #357ABD)',
            border: 'none',
            borderRadius: '8px',
            cursor: loading ? 'not-allowed' : 'pointer',
            transition: 'transform 0.15s ease, box-shadow 0.15s ease, background 0.15s ease',
            boxShadow: loading ? 'none' : '0 2px 8px rgba(74,144,217,0.3)',
            letterSpacing: '0.3px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
          }}
          onMouseEnter={(e) => {
            if (!loading) {
              e.target.style.transform = 'translateY(-1px)';
              e.target.style.boxShadow = '0 4px 16px rgba(74,144,217,0.4)';
            }
          }}
          onMouseLeave={(e) => {
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = loading ? 'none' : '0 2px 8px rgba(74,144,217,0.3)';
          }}
        >
          {loading ? '⏳ Analyzing...' : '🚀 Submit Pipeline'}
        </button>
        {nodes.length > 0 && (
          <span style={{ fontSize: '11px', color: '#a0aec0', fontFamily: "'Fira Code', monospace" }}>
            {nodes.length} node{nodes.length !== 1 ? 's' : ''} · {edges.length} edge{edges.length !== 1 ? 's' : ''}
          </span>
        )}
      </div>

      {/* Result Modal */}
      {showModal && <ResultModal />}
    </>
  );
};