import { useUserDetailsQuery } from '@hooks';
import { useFetchAvailableItems } from '@hooks/products';
import { AnalyticsManager } from '@managers';
import { EventEnum } from '@managers/types';

export const useLogMatchLocationEvent = () => {
  const { data: userDetails } = useUserDetailsQuery();
  const { data: availableItems } = useFetchAvailableItems();

  const logEvent = (
    eventType: EventEnum,
    eventName: string,
    additionalParams?: Record<string, unknown>
  ) => {
    AnalyticsManager.logEvent({
      eventType,
      eventName,
      properties: {
        current_location: userDetails?.city,
        match_location: userDetails?.matchCity,
        are_location_same: userDetails?.city === userDetails?.matchCity,
        is_travel_pass_active:
          availableItems?.itemsExpireAt?.travelPass &&
          availableItems?.itemsExpireAt?.travelPass > 0,
        ...additionalParams,
      },
    });
  };

  return logEvent;
};
