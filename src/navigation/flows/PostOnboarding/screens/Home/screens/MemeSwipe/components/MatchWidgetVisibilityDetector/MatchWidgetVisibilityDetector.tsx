import type { Props } from './types';
import { Show } from '@components';
import { usePendingMatches } from '@hooks';

const MatchWidgetVisibilityDetector = ({ children }: Props) => {
  const { data: isWidgetVisible = false } = usePendingMatches({
    select: (data) => data.matchWidget.showWidget,
    notifyOnChangeProps: ['data'],
    enabled: false,
  });

  return <Show when={isWidgetVisible}>{children}</Show>;
};

export default MatchWidgetVisibilityDetector;
