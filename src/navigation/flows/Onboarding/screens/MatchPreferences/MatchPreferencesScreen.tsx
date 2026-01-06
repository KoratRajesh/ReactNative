import { MatchPreferencesWrapper } from '@navigation/flows/Common';
import type { Props } from './types';

const MatchPreferencesScreen = ({ navigation }: Props) => {
  const submitHandler = () => {
    navigation.navigate('OnboardingLocation');
  };

  return (
    <MatchPreferencesWrapper
      hideLoading
      flow="onboarding"
      submitHandler={submitHandler}
    />
  );
};

export default MatchPreferencesScreen;
