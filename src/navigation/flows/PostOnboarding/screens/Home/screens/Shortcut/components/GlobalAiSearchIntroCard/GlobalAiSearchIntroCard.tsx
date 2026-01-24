import { PrimaryButton, StyledText } from '@components';
import { SearchWithBlueSparkle } from '@components/oasis/Icon/Search/SearchIcon';
import FastImage from '@d11/react-native-fast-image';
import { useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { useNavigation } from '@react-navigation/native';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef } from 'react';
import { Animated, ImageBackground, View } from 'react-native';
import CardFrame from '../../../MemeSwipe/components/CardFrame';
import { NavigationProp } from '../../../MemeSwipe/types';
import styles from './styles';
import { Props } from './types';
import { dimensions } from '@foundation';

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
