import { AnalyticsManager, EventEnum } from '@managers';
import { Animated, Linking, Pressable, StyleSheet, View } from 'react-native';
import { colors, dimensions } from '@foundation';
import { useEffect, useRef } from 'react';

import CardFrame from '../CardFrame';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyledText } from '@components';

const BlindDateSurveyCard = ({ isFirstCard }: { isFirstCard: boolean }) => {
  const progressAnim = useRef(new Animated.Value(100)).current;
  const duration = 3000;

  useEffect(() => {
    if (isFirstCard) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.BlindDateSurveyCard,
        eventName: 'Appeared',
      });
      Animated.timing(progressAnim, {
        toValue: 0,
        duration: duration,
        useNativeDriver: false,
      }).start();
    }
    return () => progressAnim.stopAnimation();
  }, [isFirstCard, progressAnim]);
  return (
    <CardFrame extraStyles={{}}>
      <LinearGradient
        colors={['#193F48', '#0A0C0D']}
        style={{
          flex: 1,
          alignItems: 'center',
          justifyContent: 'center',
          alignContent: 'center',
          gap: 24,
          paddingHorizontal: 20,
        }}
      >
        <View style={styles.progressContainer}>
          <Animated.View
            style={[
              styles.progressBar,
              {
                width: progressAnim.interpolate({
                  inputRange: [0, 100],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          />
        </View>
        <StyledText
          variant="h1"
          style={{
            color: colors.background.tidalGreen,
            textAlign: 'center',
          }}
        >
          Would you go on a blind date?😎
        </StyledText>

        <FastImage
          resizeMode="contain"
          source={require('@images/meme-swipe-screen/blind-date-blurred.webp')}
          style={styles.blurredImage}
        />

        <StyledText
          variant="b-ultra"
          style={{
            color: colors.common.white,
            textAlign: 'center',
          }}
        >
          We are designing a new feature called{' '}
          <StyledText
            variant="b-ultra"
            style={{
              color: colors.background.tidalGreen,
            }}
          >{`"Blind Match"`}</StyledText>
          . Up for a call to share your views?🫶{' '}
        </StyledText>

        <Pressable
          style={{
            paddingHorizontal: 20,
            paddingVertical: 12,
            borderRadius: 16,
            backgroundColor: colors.common.transparent,
            borderWidth: 1.2,

            borderColor: colors.background.tidalGreen,
          }}
          onPress={() => {
            Linking.openURL('https://forms.gle/GjhAaCKTsmeWQecy7');
          }}
        >
          <StyledText
            variant="h4"
            style={{
              color: colors.background.tidalGreen,
            }}
          >
            Sign me up!
          </StyledText>
        </Pressable>
      </LinearGradient>
    </CardFrame>
  );
};

const styles = StyleSheet.create({
  blurredImage: {
    aspectRatio: 342 / 149,
    width: '100%',
  },
  progressBar: {
    backgroundColor: colors.background.tidalGreen,
    height: '100%',
  },
  progressContainer: {
    backgroundColor: colors.common.transparent,
    bottom: 0,
    height: dimensions[1.5],
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
});

export default BlindDateSurveyCard;
