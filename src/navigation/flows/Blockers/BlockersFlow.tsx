import { LocationPermissionScreen } from './screens';

import { Show } from '@components';

import { useLocation } from './hooks';

import { Logger, QueryKeyGenerator } from '@utils';

import type { Props } from './types';
import { useQueryClient } from '@providers';
import { InitData } from '@types';
import { AnalyticsManager, EventEnum } from '@managers';

const BlockersFlow = ({ children }: Props) => {
  const { isEnabled: isLocationEnabled, enableLocation } = useLocation();
  const client = useQueryClient();
  const data = client.getQueryData<InitData>(QueryKeyGenerator.InitData());
  const locationEnableHandler = async () => {
    await enableLocation({
      onError: (error) => Logger.error({ error }),
    });
    AnalyticsManager.logEvent({
      eventType: EventEnum.PostLocationDataRequest,
      eventName: 'location data requset',
      properties: {
        file: 'BlockersFlow.tsx:26',
      },
    });
  };

  return (
    <Show
      when={isLocationEnabled}
      fallback={
        data?.restrictLocation ?? true ? (
          <LocationPermissionScreen onLocationEnable={locationEnableHandler} />
        ) : (
          children
        )
      }
    >
      {children}
    </Show>
  );
};

export default BlockersFlow;
