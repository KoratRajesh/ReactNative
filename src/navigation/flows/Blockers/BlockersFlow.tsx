import { Show } from '@schmoozedating/oasis';

import { LocationPermissionScreen } from './screens';

import { useLocationEnabledStatus } from './hooks';

import { Logger } from '@utils';

import { Props } from './types';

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
