import { Show } from '@components';

import { useMatchSuggestionsQuery } from '@hooks';

import type { Props } from './types';

const MatchWidgetVisibilityDetector = ({ children }: Props) => {
  const { data: isWidgetVisible = false } = useMatchSuggestionsQuery({
    select: (data) => data.matchWidget.showWidget,
    notifyOnChangeProps: ['data'],
  });

  return <Show when={isWidgetVisible}>{children}</Show>;
};

export default MatchWidgetVisibilityDetector;
