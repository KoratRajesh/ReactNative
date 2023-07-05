import {
  BlockersFlow,
  LoginFlow,
  OnboardingFlow,
  PostOnboardingFlow,
} from './flows';

import DeepLinking from './DeepLinking';
import { Show } from '@components';

import {
  useAuth,
  useOnboardingStatus,
  useSignInStatus,
  useUpdateUserOnboardedStatus,
  useUserDetailsQuery,
} from '@hooks';

const Navigator = () => {
  const { isSignedIn } = useSignInStatus();
  const { isOnboardingComplete } = useOnboardingStatus();
  const { refetch } = useUserDetailsQuery();
  const authToken = useAuth((auth) => auth.token);
  // The onboarding status provided by the server.
  const updateOnboardingStatus = useUpdateUserOnboardedStatus();
  const finishOnboarding = () => updateOnboardingStatus(true);
  if (isOnboardingComplete && authToken) {
    refetch();
  }
  return (
    <DeepLinking>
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
    </DeepLinking>
  );
};

export default Navigator;
