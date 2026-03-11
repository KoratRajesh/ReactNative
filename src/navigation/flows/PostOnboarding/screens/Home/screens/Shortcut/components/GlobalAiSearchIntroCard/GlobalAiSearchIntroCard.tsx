import { OutlinedText, PrimaryButton, StyledText } from '@components';
import { SearchWithBlueSparkle } from '@components/oasis/Icon/Search/SearchIcon';
import FastImage from '@d11/react-native-fast-image';
import { useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef } from 'react';
import { Animated, View, StyleSheet } from 'react-native';
import CardFrame from '../../../MemeSwipe/components/CardFrame';
import { NavigationProp } from '../../../MemeSwipe/types';
import { Props } from './types';
import { colors, dimensions, GTMaruFont } from '@foundation';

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
      <FastImage
        source={require('@images/behaviour-score/rating-intro-card-bg.webp')}
        style={styles.bgImage}
      />
      <View style={styles.wrapper}>
        <View style={styles.headerWrap}>
          <FastImage
            resizeMode="contain"
            style={styles.headerImage}
            source={
              userData?.gender == 'Male'
                ? require('@images/schmoozed-you-matches-screen/people_finder_men.webp')
                : require('@images/schmoozed-you-matches-screen/people_finder_women.webp')
            }
          />
          <View style={styles.infoWrap}>
            <StyledText style={styles.introducingText} variant={'b1'}>
              Introducing
            </StyledText>
            <OutlinedText
              shadowVariant="xl"
              style={styles.shortCutTitle}
              variant={'h-ultra'}
            >
              PEOPLE FINDER
            </OutlinedText>
          </View>
          <StyledText style={styles.infoText} variant={'b-ultra'}>
            Search by interests, photos, or anything in between
          </StyledText>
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
    </CardFrame>
  );
};

export default GlobalAiSearchIntroCard;
const styles = StyleSheet.create({
  bgImage: StyleSheet.absoluteFillObject,
  cardFrame: { borderWidth: 0 },
  headerImage: {
    aspectRatio: 337 / 80,
    width: '100%',
  },
  headerWrap: { gap: dimensions[5] },
  infoText: {
    color: colors.background.white,
    textAlign: 'center',
  },
  infoWrap: {
    alignItems: 'center',
    gap: dimensions[2],
  },
  introducingText: {
    color: colors.greenShades.matchRecCard,
    textAlign: 'center',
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
    fontFamily: GTMaruFont.Bold,
    fontSize: 28,
    letterSpacing: 0,
    lineHeight: 34,
  },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[10],
    justifyContent: 'center',
    paddingHorizontal: dimensions[2.5],
  },
});
