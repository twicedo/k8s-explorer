import { createContext, useContext, ReactNode, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { HeaderBar } from './HeaderBar';
import { SidebarPanel } from './SidebarPanel';
import { CanvasLayer } from './CanvasLayer';
import { ContextDrawer } from './ContextDrawer';
import { ToastContainer } from '../ui/Toast';
import { useUIStore } from '../../store/useUIStore';
import { useGraphStore } from '../../store/useGraphStore';

interface LayoutContextValue {
  sidebarOpen: boolean;
  toggleSidebar: () => void;
  contextOpen: boolean;
  openContext: () => void;
  closeContext: () => void;
}

const LayoutContext = createContext<LayoutContextValue | null>(null);

export function useLayout() {
  const ctx = useContext(LayoutContext);
  if (!ctx) throw new Error('useLayout must be used within LayoutProvider');
  return ctx;
}

interface LayoutProviderProps {
  children: ReactNode;
}

function LayoutProvider({ children }: LayoutProviderProps) {
  const { sidebarOpen, setSidebarOpen } = useUIStore();
  const { detailPanelOpen, setDetailPanelOpen } = useUIStore();

  const toggleSidebar = () => setSidebarOpen(!sidebarOpen);
  const openContext = () => setDetailPanelOpen(true);
  const closeContext = () => setDetailPanelOpen(false);

  return (
    <LayoutContext.Provider
      value={{
        sidebarOpen,
        toggleSidebar,
        contextOpen: detailPanelOpen,
        openContext,
        closeContext,
      }}
    >
      {children}
    </LayoutContext.Provider>
  );
}

export function AppLayout() {
  const { sidebarOpen, detailPanelOpen, setSidebarOpen } = useUIStore();
  const { resetGraph } = useGraphStore();

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === '0' && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        resetGraph();
      }
      if (e.key === 'm' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        const active = document.activeElement;
        if (!(active instanceof HTMLInputElement || active instanceof HTMLTextAreaElement)) {
          e.preventDefault();
          setSidebarOpen(!sidebarOpen);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [sidebarOpen, resetGraph, setSidebarOpen]);

  return (
    <LayoutProvider>
      <div className="fixed inset-0 flex flex-col bg-bg-primary overflow-hidden">
        <HeaderBar />

        <div className="flex-1 flex relative overflow-hidden">
          <AnimatePresence mode="wait">
            <SidebarPanel />
          </AnimatePresence>

          <CanvasLayer />

          <AnimatePresence mode="wait">
            {detailPanelOpen && <ContextDrawer />}
          </AnimatePresence>
        </div>

        <ToastContainer />
      </div>
    </LayoutProvider>
  );
}

AppLayout.displayName = 'AppLayout';