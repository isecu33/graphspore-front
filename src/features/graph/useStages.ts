import { useCatalog, type Graph, type GraphNode, type Stage } from '@/api';
import { useSession } from '@/features/session';

export interface PathStage {
  id: Stage;
  name: string;
  pending: boolean;
  /** First instructions of the stage that the person has followed. */
  actionId: string | null;
  nodes: readonly GraphNode[];
}

/**
 * Stages with something done, and the ones still to come. Progress is what the API asks next, not the step that is
 * open: looking at an old step again must not turn finished stages into pending ones.
 */
export function useStages(graph: Graph): PathStage[] {
  const { content } = useCatalog();
  const { doneActions, identification } = useSession();
  const order = content.stages.map(({ id }) => id);
  const next = identification?.next;
  const progress = !next || next.kind === 'end' ? order.length : order.indexOf(next.stage);

  return content.stages.flatMap(({ id, name }, index) => {
    const nodes = graph.nodes.filter((node) => node.stage === id);
    const actionId =
      content.actions.find((action) => action.stage === id && doneActions.includes(action.id))?.id ?? null;
    const isDone = nodes.length > 0 || actionId !== null;
    return isDone || index >= progress ? [{ id, name, pending: !isDone, actionId, nodes }] : [];
  });
}
