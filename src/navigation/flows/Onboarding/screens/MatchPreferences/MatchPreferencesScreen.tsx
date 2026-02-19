import { FlowName } from '@api/v1/auth/types';
import { useUserDetailsQuery } from '@hooks';
import { MatchPreferencesWrapper } from '@navigation/flows/Common';
import { useCallback } from 'react';
import type { Props } from './types';

const MatchPreferencesScreen = ({ navigation }: Props) => {
  const { data: userData } = useUserDetailsQuery();
  const submitHandler = useCallback(() => {
    if (userData?.flowName === FlowName.EXPLORE_MODE) {
      navigation.navigate('OnboardingLocation');
    } else {
      navigation.navigate('DatingIntention');
    }
  }, [navigation, userData?.flowName]);

  return (
    <MatchPreferencesWrapper
      hideLoading
      flow="onboarding"
      flowName={userData?.flowName}
      submitHandler={submitHandler}
    />
  );
};

export default MatchPreferencesScreen;
