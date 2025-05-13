import { BottomSheetProvider, ScreenFrame } from '@components';
import { Card, Header } from './components';
import type { Props } from './types';
import { View } from 'react-native';
import { dimensions } from '@foundation';
import { useEffect } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import { AnalyticsManager, EventEnum } from '@managers';

const MatchFeedbackScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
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
          <Card userId={matchId} />
        </View>
      </ScreenFrame>
    </BottomSheetProvider>
  );
};

export default MatchFeedbackScreen;
