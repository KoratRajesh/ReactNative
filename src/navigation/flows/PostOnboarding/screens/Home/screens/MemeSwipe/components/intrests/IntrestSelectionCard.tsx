import { PlusIcon, PrimaryButton, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { AnalyticsManager, EventEnum } from '@managers';
import { useEffect, useRef } from 'react';
import { Animated, ImageBackground, View, StyleSheet } from 'react-native';
import CardFrame from '../../../MemeSwipe/components/CardFrame';

import { colors, dimensions } from '@foundation';
import { useNavigation } from '@react-navigation/native';
import { PostOnboardingNavigationProp } from '@navigation/flows/PostOnboarding/types';
export interface Props {
  isFirstCard: boolean;
}

const duration = 3000;

const InterestSelectionCard = ({ isFirstCard }: Props) => {
  const progressAnim = useRef(new Animated.Value(100)).current;
  const navigation = useNavigation<PostOnboardingNavigationProp>();
  useEffect(() => {
    if (isFirstCard) {
      Animated.timing(progressAnim, {
        toValue: 0,
        duration: duration,
        useNativeDriver: false,
      }).start();
    }
    return () => progressAnim.stopAnimation();
  }, [isFirstCard, progressAnim]);

  return (
    <CardFrame extraStyles={styles.cardFrame}>
      <ImageBackground
        source={require('@images/behaviour-score/rating-intro-card-bg.webp')}
        style={styles.topGradientBg}
      >
        <View style={styles.wrapper}>
          <FastImage
            resizeMode="contain"
            source={require('@images/intrests-card.webp')}
            style={styles.headerImage}
          />
          <StyledText
            variant="h2"
            style={{
              color: colors.typography.typoWhite,
              textAlign: 'center',
              marginHorizontal: dimensions[4],
            }}
          >
            Adding interests improves your profile visibility
          </StyledText>
          <StyledText
            variant="b2"
            style={{
              color: colors.typography.blueDisabled,
              marginHorizontal: dimensions[10],
              textAlign: 'center',
            }}
          >
            Add hobbies & flaunt your vibe
          </StyledText>
          <View style={styles.infoWrap} />
          <View style={{ width: '60%', marginTop: dimensions[2] }}>
            <PrimaryButton
              icon={<PlusIcon color={colors.common.white} />}
              label="Add your interests"
              size="xl"
              variant="blue"
              onPress={() => {
                console.log('>> Interests selection card clicked');
                AnalyticsManager.logEvent({
                  eventType: EventEnum.MemeCard,
                  eventName: 'Interests selection card clicked',
                });
                navigation.navigate('Interests', {
                  mode: 'add',
                  source: 'Meme Swipe',
                });
              }}
            />
          </View>
        </View>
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
      </ImageBackground>
    </CardFrame>
  );
};

export default InterestSelectionCard;

const styles = StyleSheet.create({
  cardFrame: { borderWidth: 0 },
  headerImage: {
    height: 100,
    width: 123,
  },
  infoWrap: {
    alignItems: 'flex-start',
    alignSelf: 'flex-start',
    gap: dimensions[5],
    justifyContent: 'center',
    marginTop: dimensions[2],
    paddingHorizontal: dimensions[5],
  },
  progressBar: {
    backgroundColor: colors.background.tidalGreen,
    height: '100%',
  },
  progressContainer: {
    backgroundColor: colors.common.transparent,
    height: dimensions[1.5],
    left: 0,
    position: 'absolute',
    right: 0,
  },
  topGradientBg: StyleSheet.absoluteFillObject,
  wrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[2],
    justifyContent: 'center',
  },
});
