import { ScreenFrame } from '@components';
import { Props } from './types';
import { OnboardingIntro } from '../../components';

const OnboardingInit = ({ navigation }: Props) => {
  const onProceed = () => navigation.navigate('NameGenderForm');

  return (
    <ScreenFrame screenName="Onboarding">
      <OnboardingIntro
        imageType="profile_setup"
        isLoading={false}
        text="Let’s set up your Schmooze profile!"
        onPress={onProceed}
      />
    </ScreenFrame>
  );
};

export default OnboardingInit;
