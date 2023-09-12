import { Show } from '@components';

import { usePendingMatches } from '@hooks';

import type { Props } from './types';

const MatchWidgetVisibilityDetector = ({ children }: Props) => {
  const { data: isWidgetVisible = false } = usePendingMatches({
    select: (data) => data.matchWidget.showWidget,
    notifyOnChangeProps: ['data'],
  });

  return <Show when={isWidgetVisible}>{children}</Show>;
};

export default MatchWidgetVisibilityDetector;
