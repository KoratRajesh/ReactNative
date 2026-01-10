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
    let areLocationSame = false;
    if (userDetails?.matchCity?.includes(',')) {
      const city = userDetails?.matchCity?.split?.(',')[0];
      areLocationSame = userDetails?.city?.toLowerCase() == city?.toLowerCase();
    }
    AnalyticsManager.logEvent({
      eventType,
      eventName,
      properties: {
        current_location: userDetails?.city,
        match_location: userDetails?.matchCity,
        are_location_same: areLocationSame,
        is_travel_pass_active: Boolean(
          availableItems?.itemsExpireAt?.travelPass &&
            availableItems?.itemsExpireAt?.travelPass > 0
        ),
        ...additionalParams,
      },
    });
  };

  return logEvent;
};
