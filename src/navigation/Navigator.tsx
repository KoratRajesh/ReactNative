import { useReducer } from 'react';

import {
  BlockersFlow,
  LoginFlow,
  OnboardingFlow,
  PostOnboardingFlow,
} from './flows';

import DeepLinking from './DeepLinking';
import { Show } from '@components';

import { useIsUserOnboarded, useSignInStatus } from '@hooks';

const Navigator = () => {
  const { isSignedIn } = useSignInStatus();

  // The onboarding status provided by the server.
  const isOnboardingComplete = useIsUserOnboarded();

  /**
   * This is needed for cases where the server marks onboarding as complete in the middle
   * of actual onboarding process the user is going through. For example, when the user
   * fills the match preferences, they are marked "onboarded" by the server. But for them,
   * they still need to go through "Grant Permissions" screen. To make sure this is not
   * interrupted, we use this state.
   */
  const [isOngoingOnboardingComplete, markOngoingOnboardingComplete] =
    useReducer(() => true, isOnboardingComplete);

  const isUserOnboarded = isOnboardingComplete && isOngoingOnboardingComplete;

  return (
    <DeepLinking>
      <Show fallback={<LoginFlow />} when={isSignedIn}>
        <Show
          when={isUserOnboarded}
          fallback={
            <OnboardingFlow onComplete={markOngoingOnboardingComplete} />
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
