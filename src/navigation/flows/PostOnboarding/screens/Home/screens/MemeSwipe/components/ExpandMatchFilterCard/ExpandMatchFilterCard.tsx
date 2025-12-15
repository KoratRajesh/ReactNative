import {
  FlightIcon,
  HighlightedText,
  PrimaryButton,
  StyledText,
} from '@components';
import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';
import { useNavigation } from '@react-navigation/native';
import { useLogMatchLocationEvent } from '@utils/analytics/logMatchLocationEvent';
import * as Haptics from 'expo-haptics';
import { useEffect, useRef } from 'react';
import { Animated, View } from 'react-native';
import { NavigationProp } from '../../../MemeSwipe/types';
import styles from './styles';
import { Props } from './types';

const duration = 3000;
const ExpandMatchFilterCard = ({ isFirstCard }: Props) => {
  const logMatchLocationEvent = useLogMatchLocationEvent();
  const progressAnim = useRef(new Animated.Value(100)).current;
  const navigation = useNavigation<NavigationProp>();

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

  useEffect(() => {
    if (isFirstCard) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchExhaustionCard,
        eventName: 'Appeared',
      });
    }
  }, [isFirstCard]);

  const onPressUseTravelPass = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchExhaustionCard,
      eventName: 'Change my preferences',
    });
    logMatchLocationEvent(EventEnum.MemeCard, 'Travel Pass Nudge Clicked', {});
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate('MatchLocation', {
      source: 'meme_screen_nudge',
    });
    // navigation.navigate('Preferences', {
    //   preference: PreferenceTypes.MATCH_PREFERENCE,
    // });
  };
  useEffect(() => {
    logMatchLocationEvent(EventEnum.MemeCard, 'Travel Pass Nudge Appeared', {});
  }, [logMatchLocationEvent]);

  return (
    <View style={styles.mainWrapper}>
      <View style={styles.wrapper}>
        <FastImage
          source={require('@images/behaviour-score/rating-intro-card-bg.webp')}
          style={styles.bgImage}
        />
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
        <View style={styles.contentWrapper}>
          <FastImage
            resizeMode="contain"
            source={require('@images/meme-swipe-screen/no-people-found.webp')}
            style={styles.noPeopleIcon}
          />
          <View style={styles.infoWrap}>
            <StyledText style={styles.title} variant={'h3'}>
              {`That's everyone!`}
            </StyledText>
            <HighlightedText
              color={colors.background.tidalGreen}
              colorVariant="b-ultra"
              coloredWords={['Travel Pass']}
              normalColor={colors.common.white}
              style={styles.infoText}
              text={`You've seen all people nearby. Change your city with Travel Pass and meet new people`}
              variant="b-ultra"
            />
          </View>
          <PrimaryButton
            icon={<FlightIcon color={colors.common.white} size={16} />}
            label="Use travel pass"
            size="xl"
            onPress={onPressUseTravelPass}
          />
        </View>
      </View>
    </View>
  );
};

export default ExpandMatchFilterCard;
