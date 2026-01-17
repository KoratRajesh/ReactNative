import { PrimaryButton, StyledText } from '@components';
import { View } from 'react-native';
import styles from './styles';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { AnalyticsManager, EventEnum } from '@managers';
import { useEffect } from 'react';

const DatingCoachChatNudge = ({
  onPressAskMe,
}: {
  onPressAskMe: () => void;
}) => {
  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ChatsScreen,
      eventName: 'Dating Coach V3 Nudge Appeared',
    });
  }, []);

  const onPress = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ChatsScreen,
      eventName: 'Dating Coach V3 Nudge Clicked',
      properties: { value: 'ask_me' },
    });
    onPressAskMe();
  };

  return (
    <View style={styles.wrapper}>
      <LinearGradient
        colors={['#F5FAFF', '#F5FAFF', '#FDFFF5', '#FAFFEB']}
        end={{ x: 0, y: 0 }}
        locations={[0, 0.8, 0.87, 1]}
        start={{ x: 1, y: 0 }}
        style={styles.bgGradient}
      />
      <FastImage
        resizeMode="contain"
        source={require('@images/chat-screen/dating-coach.webp')}
        style={styles.coachWrap}
      />
      <View style={styles.titleWrapper}>
        <StyledText style={styles.title} variant="h4">
          Dating Coach
        </StyledText>
        <StyledText style={styles.info} variant="b2-m">
          Need help with this chat?
        </StyledText>
      </View>
      <PrimaryButton
        borderWidth={0}
        label="Ask me"
        size="md"
        style={styles.button}
        wrapperStyle={styles.buttonWrap}
        customChild={
          <View style={styles.buttonWrapper}>
            {/* <BotIcon /> */}
            <StyledText style={styles.whiteText} variant="b2-m">
              Ask me
            </StyledText>
          </View>
        }
        onPress={onPress}
      />
    </View>
  );
};

export default DatingCoachChatNudge;
