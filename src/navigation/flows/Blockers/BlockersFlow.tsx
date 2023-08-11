import { LocationPermissionScreen } from './screens';

import { Show } from '@components';

import { useLocation } from './hooks';

import { Logger, QueryKeyGenerator } from '@utils';

import type { Props } from './types';
import { useQueryClient } from '@providers';
import { InitData } from '@types';

const BlockersFlow = ({ children }: Props) => {
  const { isEnabled: isLocationEnabled, enableLocation } = useLocation();
  const client = useQueryClient();
  const data = client.getQueryData<InitData>(QueryKeyGenerator.InitData());
  const locationEnableHandler = async () => {
    await enableLocation({
      onError: (error) => Logger.error({ error }),
    });
  };

  return (
    <Show
      when={isLocationEnabled}
      fallback={
        data?.restrictLocation ?? false ? (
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
