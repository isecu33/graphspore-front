import { Fragment } from 'react';
import type { Candidate, Deviation, Graph } from '@/api';
import { useSession } from '@/features/session';
import { DecisionTimeline } from '@/ui';
import { DecisionStep } from './DecisionStep';
import { useStages } from './useStages';

interface DecisionPathProps {
  graph: Graph;
  /** Answers that do not fit this candidate are marked. */
  compared: Candidate | undefined;
  onOpenDeviation: (stepId: string, deviation: Deviation) => void;
}

/** Everything done so far from top to bottom, under the stage it belongs to, and the stages to come. */
export function DecisionPath({ graph, compared, onOpenDeviation }: DecisionPathProps) {
  const stages = useStages(graph);
  const { goToAction } = useSession();
  return (
    <DecisionTimeline>
      {stages.map(({ id, name, pending, actionId, nodes }) => (
        <Fragment key={id}>
          <DecisionTimeline.Stage
            label={name}
            pending={pending}
            onClick={
              actionId === null
                ? undefined
                : () => {
                    goToAction(actionId, { returnTo: 'graph' });
                  }
            }
          />
          {nodes.map((node) => (
            <DecisionStep key={node.stepId} node={node} compared={compared} onOpenDeviation={onOpenDeviation} />
          ))}
        </Fragment>
      ))}
    </DecisionTimeline>
  );
}
