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

  const [isAssasinBlocked, setIsAssasinBlocked] = useState(false);

  const signout = useAuth((state) => state.signOut);

  const showBlockerToast = () => {
    Toast.show({
      type: 'warningToast',
      text1:
        'Due to suspicious activity, you have been disabled from using this app.',
    });
  };

  const onValueChangeListener = useCallback(
    (key: string) => {
      switch (key) {
        case StorageKeys.Is401Blocked: {
          const is401Blocked =
            primitiveStorage.getBoolean(StorageKeys.Is401Blocked) ?? false;
          if (is401Blocked) {
            signout();
            showBlockerToast();
          }
          break;
        }
        case StorageKeys.IsAssasinBlocked: {
          const isAssasinBlocked =
            primitiveStorage.getBoolean(StorageKeys.IsAssasinBlocked) ?? false;
          setIsAssasinBlocked(isAssasinBlocked);
          if (isAssasinBlocked) {
            showBlockerToast();
          }
          break;
        }
        default:
          break;
      }
    },
    [signout]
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
