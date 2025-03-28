import { AnalyticsManager, EventEnum } from '@managers';
import type { Props } from './types';
import { MemeLanguageWrapper } from '@navigation/flows/Common';

const MemeLanguageScreen = ({ navigation }: Props) => {
  const onMutateSuccess = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingCompleted,
      eventName: 'Signed up',
    });
    navigation.navigate('MemePreferenceResults');
  };
  return (
    <MemeLanguageWrapper flow="onboarding" onMutateSuccess={onMutateSuccess} />
  );
};

export default MemeLanguageScreen;
