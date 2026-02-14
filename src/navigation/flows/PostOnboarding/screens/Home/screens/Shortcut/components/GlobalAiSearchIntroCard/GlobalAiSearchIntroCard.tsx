import { PrimaryButton, StyledText } from '@components';
import { SearchWithBlueSparkle } from '@components/oasis/Icon/Search/SearchIcon';
import FastImage from '@d11/react-native-fast-image';
import { useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef } from 'react';
import { Animated, ImageBackground, View, StyleSheet } from 'react-native';
import CardFrame from '../../../MemeSwipe/components/CardFrame';
import { NavigationProp } from '../../../MemeSwipe/types';
import { Props } from './types';
import { colors, dimensions } from '@foundation';

const duration = 3000;

const GlobalAiSearchIntroCard = ({ isFirstCard }: Props) => {
  const progressAnim = useRef(new Animated.Value(100)).current;
  const navigation = useNavigation<NavigationProp>();

  useEffect(() => {
    if (isFirstCard) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MemeCard,
        eventName: 'Global AI Search appeared',
      });
      Animated.timing(progressAnim, {
        toValue: 0,
        duration: duration,
        useNativeDriver: false,
      }).start();
    }
    return () => progressAnim.stopAnimation();
  }, [isFirstCard, progressAnim]);

  const onPressSeeProfiles = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MemeCard,
      eventName: 'Global AI Search Clicked CTA',
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate('AISchmoozedYouSearch', {
      source: 'GLOBAL',
      sourceForEvent: 'CTA',
    });
  };
  const { data: userData } = useUserDetailsQuery();
  return (
    <CardFrame extraStyles={styles.cardFrame}>
      <ImageBackground
        source={require('@images/behaviour-score/rating-intro-card-bg.webp')}
        style={styles.topGradientBg}
      >
        <View style={styles.wrapper}>
          <FastImage
            resizeMode="contain"
            style={styles.headerImage}
            source={
              userData?.gender === 'Male'
                ? require('@images/schmoozed-you-matches-screen/people_finder_men.webp')
                : require('@images/schmoozed-you-matches-screen/people_finder_women.webp')
            }
          />
          <View style={styles.infoWrap}>
            <View style={{ gap: dimensions[1], alignItems: 'center' }}>
              <StyledText style={styles.introducingText} variant={'b1'}>
                Introducing
              </StyledText>
              <StyledText style={styles.shortCutTitle} variant={'h-bold'}>
                PEOPLE FINDER
              </StyledText>
              <StyledText style={styles.infoText} variant={'b-ultra'}>
                Search by interests, photos, or anything in between
              </StyledText>
            </View>
          </View>
          <PrimaryButton
            icon={<SearchWithBlueSparkle />}
            label="Try people finder"
            size="lg"
            variant="white"
            onPress={onPressSeeProfiles}
          />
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

export default GlobalAiSearchIntroCard;
const styles = StyleSheet.create({
  cardFrame: { borderWidth: 0 },
  headerImage: {
    height: 80,
    width: '100%',
  },
  infoText: {
    color: colors.background.white,
    textAlign: 'center',
  },
  infoWrap: {
    alignItems: 'center',
    gap: dimensions[5],
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
  introducingText: {
    color: colors.greenShades.greenDull1,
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
  shortCutTitle: {
    color: colors.background.tidalGreen,
  },
  topGradientBg: StyleSheet.absoluteFillObject,
  wrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[10],
    justifyContent: 'center',
  },
});
