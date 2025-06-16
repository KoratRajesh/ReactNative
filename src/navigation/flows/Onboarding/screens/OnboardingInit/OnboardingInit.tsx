import { ScreenFrame } from '@components';
import { Props } from './types';
import { OnboardingIntro } from '../../components';
import { AnalyticsManager, EventEnum } from '@managers';

const OnboardingInit = ({ navigation }: Props) => {
  const onProceed = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingBasicDetails,
      eventName: 'Continue button',
    });
    navigation.navigate('NameGenderForm');
  };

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
