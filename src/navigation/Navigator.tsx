import {
  BlockersFlow,
  LoginFlow,
  OnboardingFlow,
  PostOnboardingFlow,
} from './flows';

import { Show } from '@components';

import {
  useAuth,
  useOnboardingStatus,
  useSignInStatus,
  useUpdateUserOnboardedStatus,
} from '@hooks';
import { primitiveStorage, StorageKeys } from '@storage';
import { useCallback, useEffect, useState } from 'react';
import GlobalBlocker from './flows/Common/GlobalBlocker';
import Toast from 'react-native-toast-message';

const Navigator = () => {
  const { isSignedIn } = useSignInStatus();
  const { isOnboardingComplete } = useOnboardingStatus();

  // The onboarding status provided by the server.
  const updateOnboardingStatus = useUpdateUserOnboardedStatus();
  const finishOnboarding = () => updateOnboardingStatus(true);

  const [isAssasinBlocked, setIsAssasinBlocked] = useState(
    primitiveStorage.getBoolean(StorageKeys.IsAssasinBlocked) ?? false
  );

  const clearAuthData = useAuth((state) => state.clearAuthData);

  const showBlockerToast = (flow: 'assasin' | '401-blocked') => {
    Toast.show({
      type: 'warningToast',
      text1:
        flow === 'assasin'
          ? 'Due to suspicious activity, you have been disabled from using this app.'
          : 'You have been logged out of the app.',
    });
  };

  const onValueChangeListener = useCallback(
    (key: string) => {
      switch (key) {
        case StorageKeys.Is401Blocked: {
          const is401Blocked =
            primitiveStorage.getBoolean(StorageKeys.Is401Blocked) ?? false;
          if (is401Blocked) {
            clearAuthData();
            showBlockerToast('401-blocked');
          }
          break;
        }
        case StorageKeys.IsAssasinBlocked: {
          const isAssasinBlocked =
            primitiveStorage.getBoolean(StorageKeys.IsAssasinBlocked) ?? false;
          setIsAssasinBlocked(isAssasinBlocked);
          if (isAssasinBlocked) {
            showBlockerToast('assasin');
          }
          break;
        }
        default:
          break;
      }
    },
    [clearAuthData]
  );

  useEffect(() => {
    const listener = primitiveStorage.addOnValueChangedListener(
      onValueChangeListener
    );

    return () => {
      listener.remove();
    };
  }, [onValueChangeListener]);

  return (
    <Show fallback={<GlobalBlocker />} when={!isAssasinBlocked}>
      <Show fallback={<LoginFlow />} when={isSignedIn}>
        <Show
          when={!isOnboardingComplete}
          fallback={
            <BlockersFlow>
              <PostOnboardingFlow />
            </BlockersFlow>
          }
        >
          <OnboardingFlow onComplete={finishOnboarding} />
        </Show>
      </Show>
    </Show>
  );
};

export default Navigator;
