import { useEffect, useState } from 'react';

import {
  BlockersFlow,
  LoginFlow,
  OnboardingFlow,
  PostOnboardingFlow,
} from './flows';

import DeepLinking from './DeepLinking';
import { Show } from '@components';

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
  // temporary workaround. Core logic needs to be improved later
  const [isOnboardingCompleteState, setIsOnboardingCompleteState] =
    useState(isOnboardingComplete);

  useEffect(() => {
    if (!isSignedIn) {
      updateOnboardingStatus(false);
    }
  }, [isSignedIn, updateOnboardingStatus]);

  const startOnboarding = () => setIsOnboardingInProcess(true);
  const finishOnboarding = () => {
    updateOnboardingStatus(true);
    setIsOnboardingInProcess(false);
    setIsOnboardingCompleteState(true);
  };

  // If the user has completed onboarding and is signed in, they will be sent directly to the BlockersFlow and PostOnboardingFlow.
  const isInOnboardingFlow =
    isOnboardingCompleteState && !isOnboardingInProcess;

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
