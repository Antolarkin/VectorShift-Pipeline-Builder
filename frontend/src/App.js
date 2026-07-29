import { PipelineToolbar } from './toolbar';
import { PipelineUI } from './ui';
import { SubmitButton } from './submit';
import ErrorBoundary from './ErrorBoundary';

function App() {
  return (
    <ErrorBoundary>
      <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
        <PipelineToolbar />
        <PipelineUI />
        <SubmitButton />
      </div>
    </ErrorBoundary>
  );
}

export default App;