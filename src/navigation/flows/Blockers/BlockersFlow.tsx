import { LocationPermissionScreen } from './screens';

import { Show } from '@components';

import { useLocationEnabledStatus } from './hooks';

import { Logger } from '@utils';

import type { Props } from './types';

const BlockersFlow = ({ children }: Props) => {
  const { isEnabled: isLocationEnabled, enableLocation } =
    useLocationEnabledStatus();

  const locationEnableHandler = async () => {
    await enableLocation({
      onError: (error) => Logger.error({ error }),
    });
  };

  return (
    <Show
      when={isLocationEnabled}
      fallback={
        <LocationPermissionScreen onLocationEnable={locationEnableHandler} />
      }
    >
      {children}
    </Show>
  );
};

export default BlockersFlow;
