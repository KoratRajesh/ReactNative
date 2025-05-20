import { BottomSheetProvider, ScreenFrame } from '@components';
import { Card, Header } from './components';
import type { Props } from './types';
import { View } from 'react-native';
import { dimensions } from '@foundation';
import { useEffect } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import { AnalyticsManager, EventEnum } from '@managers';
import Toast from 'react-native-toast-message';
import { useMatchFeedbackNudge } from '@hooks';

const MatchFeedbackScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const { submitFeedback } = useMatchFeedbackNudge();
  const wrapperStyle = {
    paddingTop: Math.max(dimensions[12], top),
  };
  const matchId = route.params.userId;

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchFeedback,
      eventName: 'profile preview',
    });
  }, []);

  const onSuccess = () => {
    submitFeedback();
    Toast.show({
      type: 'successToast',
      text1: `Feedback received! We will use this to show you better profiles.`,
    });
    navigateToPrevScreen();
  };

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  return (
    <BottomSheetProvider>
      <ScreenFrame screenName="Match feedback screen">
        <View style={[styles.wrapper, wrapperStyle]}>
          <Header onBackPress={navigateToPrevScreen} />
          <Card userId={matchId} onSuccess={onSuccess} />
        </View>
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

export default MatchFeedbackScreen;
