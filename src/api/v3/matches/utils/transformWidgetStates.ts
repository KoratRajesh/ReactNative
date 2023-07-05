import { CamelCasedPropertiesDeep } from 'type-fest';
import type { MatchWidgetRaw } from '../typess';
type MatchWidget = CamelCasedPropertiesDeep<MatchWidgetRaw>;
const transformWidgetState = (rawWidget: MatchWidgetRaw) => {
  const { show_widget, widget_details } = rawWidget;
  const {
    progress_bar_state,
    reacted_schmooze,
    reacted_snooze,
    show_progress_bar,
  } = widget_details;
  console.log('show_widget', show_widget);
  console.log('widget_details', widget_details);
  const widgetState: MatchWidget = {
    showWidget: show_widget,
    widgetDetails: {
      progressBarState: {
        memeSwipes: progress_bar_state?.meme_swipes,
        widgetText: progress_bar_state?.widget_text,
        widgetUserPhotos: progress_bar_state?.widget_user_photos,
      },
      reactedSchmooze: {
        widgetText: reacted_schmooze?.widget_text,
        widgetUserPhotos: reacted_schmooze?.widget_user_photos,
      },
      reactedSnooze: {
        widgetText: reacted_snooze?.widget_text,
        widgetUserPhotos: reacted_snooze?.widget_user_photos,
      },
      showProgressBar: show_progress_bar,
    },
  };
  return widgetState;
};

export default transformWidgetState;
