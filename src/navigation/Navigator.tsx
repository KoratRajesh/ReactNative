import { useEffect, useState } from 'react';
import { Show } from '@schmoozedating/oasis';

import {
  BlockersFlow,
  LoginFlow,
  OnboardingFlow,
  PostOnboardingFlow,
} from './flows';

import DeepLinking from './DeepLinking';

import {
  useIsUserOnboarded,
  useSignInStatus,
  useUpdateUserOnboardedStatus,
} from '@hooks';

const Navigator = () => {
  const { isSignedIn } = useSignInStatus();

  // The onboarding status provided by the server.
  const isOnboardingComplete = useIsUserOnboarded();
  const updateOnboardingStatus = useUpdateUserOnboardedStatus();

  /**
   * This is needed for cases where the server marks onboarding as complete in the middle
   * of actual onboarding process the user is going through. For example, when the user
   * fills the match preferences, they are marked "onboarded" by the server. But for them,
   * they still need to go through "Grant Permissions" screen. To make sure this is not
   * interrupted, we use this state.
   */
  const [isOnboardingInProcess, setIsOnboardingInProcess] = useState(
    !isOnboardingComplete
  );
  useEffect(() => {
    if (!isSignedIn) {
      updateOnboardingStatus(false);
    }
  }, [isSignedIn, updateOnboardingStatus]);

  const startOnboarding = () => setIsOnboardingInProcess(true);
  const finishOnboarding = () => {
    updateOnboardingStatus(true);
    setIsOnboardingInProcess(false);
  };

  const isInOnboardingFlow = isOnboardingComplete && !isOnboardingInProcess;

  return (
    <DeepLinking>
      <Show fallback={<LoginFlow />} when={isSignedIn}>
        <Show
          when={isInOnboardingFlow}
          fallback={
            <OnboardingFlow
              onComplete={finishOnboarding}
              onStart={startOnboarding}
            />
          }
        >
          <BlockersFlow>
            <PostOnboardingFlow />
          </BlockersFlow>
        </Show>
      </Show>
    </DeepLinking>
  );
};

export default Navigator;
