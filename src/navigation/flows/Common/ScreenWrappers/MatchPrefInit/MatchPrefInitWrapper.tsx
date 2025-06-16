import { Props } from './types';
import { OnboardingIntro } from '@navigation/flows/Onboarding/components';

const MatchPrefInitWrapper = ({ onProceed }: Props) => {
  return (
    <OnboardingIntro
      imageType="match_preference"
      isLoading={false}
      text="Everyone has a preference. What’s yours?"
      onPress={onProceed}
    />
  );
};

export default MatchPrefInitWrapper;
