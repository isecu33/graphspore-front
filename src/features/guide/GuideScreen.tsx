import { useCatalog } from '@/api';
import { useSession } from '@/features/session';
import { ActionStep } from './ActionStep';
import { AnswerStepView } from './AnswerStepView';

/** The open step of the guide. The key gives every step a new screen, so that nothing passes from one to the next. */
export function GuideScreen() {
  const { currentStep } = useSession();
  const catalog = useCatalog();
  if (!currentStep || currentStep.kind === 'start' || currentStep.kind === 'end') return null;
  const { kind, id } = currentStep;
  if (kind === 'action') {
    const action = catalog.action(id);
    return action && <ActionStep key={id} action={action} />;
  }
  const found = catalog.answerStep(id);
  return found && <AnswerStepView key={id} found={found} />;
}
