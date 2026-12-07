import { useEffect } from 'react';
import { Header } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { GraphView } from './components/GraphView';
import { DetailPanel } from './components/DetailPanel';
import { useAppStore } from './store/useAppStore';

function App() {
  const theme = useAppStore((s) => s.theme);
  const selectConcept = useAppStore((s) => s.selectConcept);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        selectConcept(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectConcept]);

  return (
    <div className="flex h-full flex-col overflow-hidden bg-bg text-fg">
      <Header />
      <div className="flex min-h-0 flex-1">
        <Sidebar />
        <GraphView />
        <DetailPanel />
      </div>
    </div>
  );
}

export default App;
