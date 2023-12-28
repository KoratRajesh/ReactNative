import { CamelCasedPropertiesDeep } from 'type-fest';
import type { MatchWidgetRaw } from '../types';
type MatchWidget = CamelCasedPropertiesDeep<MatchWidgetRaw>;
const transformWidgetState = (rawWidget: MatchWidgetRaw) => {
  const { show_widget, widget_details } = rawWidget;
  const {
    progress_bar_state,
    reacted_schmooze,
    reacted_snooze,
    show_progress_bar,
  } = widget_details;

  const widgetState: MatchWidget = {
    showWidget: show_widget ?? false,
    widgetDetails: {
      progressBarState: {
        memeSwipes: progress_bar_state?.meme_swipes ?? 0,
        showPlusSignAfterPhotos:
          progress_bar_state?.show_plus_sign_after_photos ?? false,
        widgetText: progress_bar_state?.widget_text ?? '',
        widgetUserPhotos: progress_bar_state?.widget_user_photos ?? [],
      },
      reactedSchmooze: {
        showPlusSignAfterPhotos:
          reacted_schmooze?.show_plus_sign_after_photos ?? false,
        widgetText: reacted_schmooze?.widget_text ?? '',
        widgetUserPhotos: reacted_schmooze?.widget_user_photos ?? [],
        customStateDetails: {
          minPostInteractions:
            reacted_schmooze?.custom_state_details.min_post_interactions ?? 0,
          widgetText: reacted_schmooze?.custom_state_details.widget_text ?? '',
          widgetUserPhotos:
            reacted_schmooze?.custom_state_details.widget_user_photos ?? [],
        },
        switchToCustomState: reacted_schmooze?.switch_to_custom_state ?? false,
      },
      reactedSnooze: {
        showPlusSignAfterPhotos:
          reacted_snooze?.show_plus_sign_after_photos ?? false,
        widgetText: reacted_snooze?.widget_text ?? '',
        widgetUserPhotos: reacted_snooze?.widget_user_photos ?? [],
      },
      showProgressBar: show_progress_bar ?? false,
    },
  };
  return widgetState;
};

export default transformWidgetState;
