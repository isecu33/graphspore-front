import { Alert, Button, Skeleton, Text } from '@mantine/core';
import { useState } from 'react';
import { useGraph } from '@/api';
import { MediaModeControl } from '@/features/media';
import { ContinueButton, UpdatingArea } from '@/features/results';
import { useSession } from '@/features/session';
import { useTranslation } from '@/i18n';
import { ScreenLayout } from '@/ui';
import { CandidateChooser } from './CandidateChooser';
import { DecisionPath } from './DecisionPath';
import { DeviationDrawer, type OpenDeviation } from './DeviationDrawer';
import { EmptyPath } from './EmptyPath';
import { RecheckList } from './RecheckList';
import { useAnswerMedia } from './useAnswerMedia';

const LOADING_HEIGHT = 320;

/** The path so far as a graph: what was answered, and where every other answer would have led. */
export function GraphScreen() {
  const { t } = useTranslation(['graph', 'results', 'common']);
  const { input, identification, isFinished, isUpdating } = useSession();
  const { data: graph, isPlaceholderData, error, refetch } = useGraph(input);
  const mediaOf = useAnswerMedia();
  const [comparedId, setComparedId] = useState<string | null>(null);
  const [open, setOpen] = useState<OpenDeviation | null>(null);

  const compared = graph?.candidates.find(({ speciesId }) => speciesId === comparedId) ?? graph?.candidates[0];
  const mediaKeys =
    graph?.nodes.flatMap(({ stepId, choice }) => {
      const media = mediaOf(stepId, choice);
      return media?.kind === 'media' ? [media.mediaKey] : [];
    }) ?? [];
  const hasBranches = graph?.nodes.some(({ deviations }) => deviations.some(({ weight }) => weight > 0)) ?? false;

  return (
    <ScreenLayout title={t('title')} actions={isFinished ? undefined : <ContinueButton />}>
      {error && (
        <Alert title={t('results:loadError')}>
          <Button size="sm" onClick={() => void refetch()}>
            {t('common:retry')}
          </Button>
        </Alert>
      )}
      {!graph && !error && <Skeleton height={LOADING_HEIGHT} role="status" aria-label={t('common:loading')} />}
      {graph && (
        <UpdatingArea updating={isPlaceholderData || isUpdating}>
          <Text>
            {graph.nodes.length ? t('help.steps') : t('help.empty')} {hasBranches && t('help.branches')}
          </Text>
          <RecheckList recheck={graph.recheck} />
          <MediaModeControl mediaKeys={mediaKeys} />
          <DecisionPath
            graph={graph}
            compared={compared}
            onOpenDeviation={(stepId, deviation) => {
              setOpen({ stepId, deviation });
            }}
          />
          {graph.candidates.length > 0 ? (
            <CandidateChooser
              candidates={graph.candidates}
              value={compared?.speciesId ?? null}
              onChange={setComparedId}
            />
          ) : (
            identification && <EmptyPath identification={identification} />
          )}
        </UpdatingArea>
      )}
      <DeviationDrawer
        open={open}
        onClose={() => {
          setOpen(null);
        }}
      />
    </ScreenLayout>
  );
}
