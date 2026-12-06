import { AppLayout } from './components/layout/AppLayout';
import { useGraphStore } from './store/useGraphStore';
import { useEffect } from 'react';

function App() {
  const { resetGraph } = useGraphStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '0' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        resetGraph();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [resetGraph]);

  return <AppLayout />;
}

export default App;