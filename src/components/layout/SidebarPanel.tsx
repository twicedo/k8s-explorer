import { memo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, CheckCircle, Lock, Clock, BookOpen, Target, Layers } from 'lucide-react';
import { useGraphStore } from '../../store/useGraphStore';
import { useProgressStore } from '../../store/useProgressStore';
import { useUIStore } from '../../store/useUIStore';
import { useLayout } from './AppLayout';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import { cn } from '../../utils/helpers';
import progressionsData from '../../data/progressions.json';
import { Tile, TileHeader, TileSection, TileRow, TileAction, TileListItem } from '../ui/TileContent';

const { phases } = progressionsData as { phases: Array<{ id: string; number: number; title: string; concepts: string[]; estimatedMinutes: number; objectives: string[] }> };

export const SidebarPanel = memo(function SidebarPanel() {
  const { sidebarOpen, setSidebarOpen } = useUIStore();
  const { currentPhase, completedPhases, phaseProgress, visitNode, setCurrentPhase, completePhase } = useProgressStore();
  const { nodes, setSelection } = useGraphStore();
  const { toggleSidebar, closeContext } = useLayout();
  const reduced = useReducedMotion();
  const [expandedPhase, setExpandedPhase] = useState<number | null>(currentPhase);

  const getPhaseStatus = (index: number) => {
    if (completedPhases.includes(index)) return 'completed';
    if (index === currentPhase) return 'current';
    if (index < currentPhase) return 'available';
    return 'locked';
  };

  const handlePhaseClick = (index: number) => {
    if (index <= currentPhase || completedPhases.includes(index)) {
      setCurrentPhase(index);
      setExpandedPhase(index);
    }
  };

  const handleConceptClick = (conceptId: string) => {
    setSelection([conceptId]);
    visitNode(conceptId);
    closeContext();
  };

  const overallProgress = useProgressStore.getState().getOverallProgress();

  return (
    <>
      {!sidebarOpen && (
        <motion.button
          onClick={toggleSidebar}
          className="fixed left-4 top-[calc(var(--header-height) + var(--space-4))] z-[var(--z-sticky)] lg:hidden"
          initial={{ opacity: 0, x: -40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={reduced ? { duration: 0 } : { duration: 200 }}
          aria-label="Open sidebar"
        >
          <Tile variant="elevated" padding="sm" radius="full" shadow="lg">
            <Layers className="w-5 h-5 text-fg-primary" />
          </Tile>
        </motion.button>
      )}

      <motion.aside
        className={cn(
          'fixed left-0 top-[var(--header-height)] bottom-0 flex flex-col glass border-r border-border-subtle z-[var(--z-sidebar)] lg:z-[var(--z-sticky)]',
          !sidebarOpen && '-translate-x-full'
        )}
        initial={{ x: -288 }}
        animate={{ x: sidebarOpen ? 0 : -288 }}
        transition={reduced ? { duration: 0 } : { duration: 250, ease: [0.19, 1, 0.22, 1] }}
        style={{ width: 'var(--sidebar-width)' }}
      >
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          <Tile variant="ghost" padding="none">
            <TileHeader
              title="Learning Path"
              subtitle="8 Phases"
              icon={<BookOpen className="w-5 h-5" />}
            />

            <TileSection divided>
              {phases.map((phase, index) => {
                const status = getPhaseStatus(index);
                const progress = phaseProgress[index];
                const visitedCount = progress?.visitedConcepts.length || 0;
                const totalCount = phase.concepts.length;
                const percentage = totalCount > 0 ? Math.round((visitedCount / totalCount) * 100) : 0;
                const isExpanded = expandedPhase === index;

                const statusStyles = {
                  completed: 'bg-accent-green/10 border-accent-green/30 text-accent-green',
                  current: 'bg-accent-blue/10 border-accent-blue/30 text-accent-blue',
                  available: 'bg-bg-tertiary border-border-subtle hover:border-border-emphasis text-fg-primary',
                  locked: 'bg-bg-secondary border-border-subtle text-fg-muted',
                };

                const iconStyles = {
                  completed: 'bg-accent-green text-bg-primary',
                  current: 'bg-accent-blue text-bg-primary animate-pulse',
                  available: 'bg-bg-primary text-fg-secondary border border-border-subtle',
                  locked: 'bg-bg-primary text-fg-muted border border-border-subtle',
                };

                return (
                  <motion.div
                    key={phase.id}
                    className={cn('group', status === 'locked' && 'opacity-50 pointer-events-none')}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={reduced ? { duration: 0 } : { duration: 150, delay: index * 50 }}
                  >
                    <Tile
                      variant="outlined"
                      padding="md"
                      radius="lg"
                      className={cn(statusStyles[status], 'transition-all duration-fast')}
                      onClick={() => handlePhaseClick(index)}
                    >
                      <TileRow justify="between" align="start" gap="md">
                        <TileRow gap="sm" align="start">
                          <div className={cn('flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-body-sm font-medium', iconStyles[status])}>
                            {status === 'completed' ? (
                              <CheckCircle className="w-5 h-5" />
                            ) : status === 'locked' ? (
                              <Lock className="w-5 h-5" />
                            ) : (
                              <span>{phase.number}</span>
                            )}
                          </div>
                          <div className="min-w-0">
                            <TileRow justify="between" align="center" gap="sm">
                              <h3 className="text-body font-medium truncate max-w-[200px]">{phase.title}</h3>
                              {status === 'current' && (
                                <motion.span
                                  className="text-caption px-1.5 py-0.5 bg-accent-blue/20 text-accent-blue rounded-full"
                                  animate={{ opacity: [1, 0.5, 1] }}
                                  transition={{ duration: 1500, repeat: Infinity }}
                                >
                                  Active
                                </motion.span>
                              )}
                            </TileRow>
                            <TileRow gap="sm" align="center">
                              <span className="text-body-sm text-fg-muted">{phase.concepts.length} concepts • {phase.estimatedMinutes} min</span>
                              <div className="flex-1 h-1.5 bg-bg-primary rounded-full overflow-hidden max-w-xs">
                                <motion.div
                                  className={cn(
                                    'h-full rounded-full',
                                    status === 'completed' && 'bg-accent-green',
                                    status === 'current' && 'bg-accent-blue',
                                    'bg-border-subtle'
                                  )}
                                  initial={{ width: 0 }}
                                  animate={{ width: `${percentage}%` }}
                                  transition={reduced ? { duration: 0 } : { duration: 500, delay: 200 }}
                                />
                              </div>
                              <span className="text-caption text-fg-muted w-10 text-right">{percentage}%</span>
                            </TileRow>
                          </div>
                        </TileRow>

                        <TileAction
                          variant="ghost"
                          size="sm"
                          icon={<ChevronRight className={cn('w-4 h-4 transition-transform duration-fast', isExpanded && 'rotate-90')} />}
                          onClick={(e) => { e.stopPropagation(); setExpandedPhase(isExpanded ? null : index); }}
                          aria-label={isExpanded ? 'Collapse phase' : 'Expand phase'}
                        />
                      </TileRow>

                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={reduced ? { duration: 0 } : { duration: 200 }}
                            className="mt-3 ml-11 border-l border-border-subtle pl-3 space-y-1.5"
                          >
                            {phase.concepts.map((conceptId) => {
                              const conceptNode = nodes.find(n => n.data?.concept?.id === conceptId);
                              const visited = progress?.visitedConcepts.includes(conceptId);

                              if (!conceptNode) return null;

                              return (
                                <TileListItem
                                  key={conceptId}
                                  clickable
                                  selected={visited}
                                  icon={<span className="text-base">{conceptNode.data.concept.icon}</span>}
                                  badge={visited && <CheckCircle className="w-4 h-4 text-accent-green" />}
                                  onClick={() => handleConceptClick(conceptId)}
                                  title={conceptNode?.data?.concept?.description}
                                >
                                  <span className={cn('truncate', visited && 'font-medium')}>
                                    {conceptNode?.data?.concept?.label || conceptId}
                                  </span>
                                </TileListItem>
                              );
                            })}

                            <TileAction
                              variant={completedPhases.includes(index) ? 'primary' : visitedCount >= totalCount ? 'primary' : 'secondary'}
                              size="sm"
                              className="w-full mt-2"
                              icon={
                                completedPhases.includes(index) ? (
                                  <CheckCircle className="w-4 h-4" />
                                ) : visitedCount >= totalCount ? (
                                  <Target className="w-4 h-4" />
                                ) : (
                                  <Clock className="w-4 h-4" />
                                )
                              }
                              onClick={() => completePhase(index)}
                              disabled={completedPhases.includes(index) || visitedCount < totalCount}
                            >
                              {completedPhases.includes(index) ? 'Phase Completed' : visitedCount >= totalCount ? 'Mark Complete' : `${totalCount - visitedCount} concepts remaining`}
                            </TileAction>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </Tile>
                  </motion.div>
                );
              })}
            </TileSection>

            <Tile variant="default" padding="md" radius="lg">
              <TileRow gap="sm" align="center">
                <BookOpen className="w-4 h-4 text-fg-secondary" />
                <span className="text-body-sm text-fg-secondary">Overall Progress</span>
              </TileRow>
              <div className="h-2 bg-bg-primary rounded-full overflow-hidden mt-2">
                <motion.div
                  className="h-full bg-accent-blue rounded-full"
                  initial={{ width: 0 }}
                  animate={{ width: `${overallProgress.percentage}%` }}
                  transition={reduced ? { duration: 0 } : { duration: 800, delay: 400 }}
                />
              </div>
              <TileRow justify="between" className="mt-2">
                <span className="text-caption text-fg-muted">{overallProgress.visited}/{overallProgress.total} concepts</span>
                <span className="text-caption text-fg-muted">{useProgressStore.getState().timeSpent} min spent</span>
              </TileRow>
            </Tile>
          </Tile>
        </div>

        <div className="p-4 border-t border-border-subtle">
          <TileAction
            variant="secondary"
            size="md"
            className="w-full"
            icon={<ChevronLeft className="w-4 h-4" />}
            onClick={() => setSidebarOpen(false)}
          >
            <span>Collapse Sidebar</span>
            <kbd className="px-1.5 py-0.5 text-caption bg-bg-tertiary rounded text-fg-muted ml-auto">M</kbd>
          </TileAction>
        </div>
      </motion.aside>
    </>
  );
});

SidebarPanel.displayName = 'SidebarPanel';