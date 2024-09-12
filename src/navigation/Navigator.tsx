import {
  BlockersFlow,
  LoginFlow,
  OnboardingFlow,
  PostOnboardingFlow,
} from './flows';

import { Show } from '@components';

import {
  useOnboardingStatus,
  useSignInStatus,
  useUpdateUserOnboardedStatus,
} from '@hooks';
import { primitiveStorage, StorageKeys } from '@storage';
import { useEffect, useState } from 'react';
import { ProfileBlockerScreen } from './flows/PostOnboarding/screens';

const Navigator = () => {
  const { isSignedIn } = useSignInStatus();
  const { isOnboardingComplete } = useOnboardingStatus();

  // The onboarding status provided by the server.
  const updateOnboardingStatus = useUpdateUserOnboardedStatus();
  const finishOnboarding = () => updateOnboardingStatus(true);

  const [isAssasinBlocked, setIsAssasinBlocked] = useState(false);

  useEffect(() => {
    const listener = primitiveStorage.addOnValueChangedListener((key) => {
      if (key == StorageKeys.IsAssasinBlocked) {
        const value =
          primitiveStorage.getBoolean(StorageKeys.IsAssasinBlocked) ?? false;
        setIsAssasinBlocked(value);
      }
    });

    return () => {
      listener.remove();
    };
  }, []);

  return (
    <Show fallback={<ProfileBlockerScreen />} when={!isAssasinBlocked}>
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
