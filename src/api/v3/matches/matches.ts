import { transformMatchList, transformWidgetState } from './utils';
import { fetcher, getHeaders } from '../../utils';

import type {
  GetAllMatchesAPIPayload,
  GetAllMatchesAPIResponse,
} from './types';

const PATH_PREFIX = '/v3/matches';

const getAllMatches = async ({
  abortSignal,
  authToken,
  appState,
}: GetAllMatchesAPIPayload) => {
  const {
    data: {
      pending_matches,
      schmoozed_you_matches,
      show_widget,
      widget_details,
    },
  } = await fetcher<GetAllMatchesAPIResponse>(
    `${PATH_PREFIX}/all?user_app_state=${appState}`,
    {
      headers: getHeaders({ authToken }),
      signal: abortSignal,
    }
  );

  return {
    pendingMatchList: transformMatchList(pending_matches),
    schmoozedYouMatchList: transformMatchList(schmoozed_you_matches),
    isWidgetVisible: show_widget,
    widgetDetails: {
      schmoozeDetails: transformWidgetState(widget_details.reacted_schmooze),
      snoozeDetails: transformWidgetState(widget_details.reacted_snooze),
      isProgressBarVisible: widget_details.show_progress_bar,
      progressBarDetails: {
        ...transformWidgetState(widget_details.progress_bar_state),
        memeSwipeCount: widget_details.progress_bar_state.meme_swipes,
      },
    },
  };
};

export { getAllMatches };
