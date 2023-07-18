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
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { InitData } from '@types';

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
  const client = useQueryClient();
  const data = client.getQueryData<InitData>(QueryKeyGenerator.InitData());

  return (
    <DeepLinking>
      <Show fallback={<LoginFlow />} when={isSignedIn}>
        <Show
          when={!isOnboardingComplete}
          fallback={
            data?.restrictLocation ?? false ? (
              <BlockersFlow>
                <PostOnboardingFlow />
              </BlockersFlow>
            ) : (
              <PostOnboardingFlow />
            )
          }
        >
          <OnboardingFlow onComplete={finishOnboarding} />
        </Show>
      </Show>
    </DeepLinking>
  );
};

export default Navigator;
