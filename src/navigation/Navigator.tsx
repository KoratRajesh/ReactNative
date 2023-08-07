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
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';
import { InitData } from '@types';

const Navigator = () => {
  const { isSignedIn } = useSignInStatus();
  const { isOnboardingComplete } = useOnboardingStatus();

  // The onboarding status provided by the server.
  const updateOnboardingStatus = useUpdateUserOnboardedStatus();
  const finishOnboarding = () => updateOnboardingStatus(true);

  const client = useQueryClient();
  const data = client.getQueryData<InitData>(QueryKeyGenerator.InitData());

  return (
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
  );
};

export default Navigator;
