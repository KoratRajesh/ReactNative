import { LocationPermissionScreen } from './screens';

import { Condition } from '@components';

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
    <Condition
      isTrue={isLocationEnabled}
      fallback={
        <LocationPermissionScreen onLocationEnable={locationEnableHandler} />
      }
    >
      {children}
    </Condition>
  );
};

export { BlockersFlow };
