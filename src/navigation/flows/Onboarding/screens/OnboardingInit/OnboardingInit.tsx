import { ScreenFrame } from '@components';
import { AnalyticsManager, EventEnum } from '@managers';
import { OnboardingIntro } from '../../components';
import { Props } from './types';

const OnboardingInit = ({ navigation }: Props) => {
  const onProceed = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingBasicDetails,
      eventName: 'Continue button',
    });
    navigation.navigate('NameGenderFormNonAd');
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
