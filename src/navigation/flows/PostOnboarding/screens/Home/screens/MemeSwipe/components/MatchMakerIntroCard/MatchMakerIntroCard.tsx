import { ChatIcon, PhoneIcon, PrimaryButton, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { NavigationProp } from '../../types';
import { useNavigation } from '@react-navigation/native';
import { useFetchAvailableItems, useOracleCuratedForYouQuery } from '@hooks';
import CardFrame from '../CardFrame';
import { Animated, StyleSheet, View } from 'react-native';
import { colors, dimensions } from '@foundation';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';

const MatchMakerIntroCard = ({ isFirstCard }: { isFirstCard: boolean }) => {
  const progressAnim = useRef(new Animated.Value(100)).current;
  const duration = 3000;

  const { data: curatedForYou } = useOracleCuratedForYouQuery({});
  const captureAboutMe = curatedForYou?.captureAboutMe ?? false;
  const captureIdealMatch = curatedForYou?.captureIdealMatch ?? false;
  const anyAboutMeData = curatedForYou?.anyAboutMeData ?? false;
  const anyIdealMatchData = curatedForYou?.anyIdealMatchData ?? false;

  const matchMakerState = useMemo(() => {
    if (anyAboutMeData && captureAboutMe) {
      return 'about_me_started_not_finished';
    }
    if (anyIdealMatchData && captureIdealMatch) {
      return 'ideal_match_started_not_finished';
    }
    if (!anyIdealMatchData && captureIdealMatch) {
      return 'about_me_finished_ideal_match_not_started';
    }
    if (!captureAboutMe && !captureIdealMatch) {
      return 'both_done';
    }
    return 'both_not_started';
  }, [anyAboutMeData, anyIdealMatchData, captureAboutMe, captureIdealMatch]);

  const { data: availableItems } = useFetchAvailableItems();
  const totalReveals = useMemo(() => {
    return availableItems?.itemsAvailable?.u1AiSearchReveal || 0;
  }, [availableItems]);

  const logEvent = useCallback(
    (eventName: string) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MemeCard,
        eventName,
        properties: {
          flow: 'match_maker',
          is_ai_search_bought: totalReveals > 0,
          ai_search_balance: totalReveals,
          match_maker_state: matchMakerState,
        },
      });
    },
    [matchMakerState, totalReveals]
  );

  useEffect(() => {
    if (isFirstCard) {
      // logEvent('Match Maker Card Appeared');
      Animated.timing(progressAnim, {
        toValue: 0,
        duration: duration,
        useNativeDriver: false,
      }).start();
    }
    return () => progressAnim.stopAnimation();
  }, [isFirstCard, progressAnim, duration, logEvent]);

  const navigation = useNavigation<NavigationProp>();

  const onPressTalk = () => {
    // logEvent('Match Maker Card Clicked');
    navigation.navigate('Meet', { source: 'meme_card' });
  };

  const onTapChat = () => {
    // logEvent('Match Maker Card Clicked');
    navigation.navigate('Meet', { source: 'meme_card' });
  };

  return (
    <CardFrame extraStyles={styles.cardFrame}>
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
        <FastImage
          resizeMode="contain"
          source={require('@images/common/voice-ai-ring.webp')}
          style={styles.voiceAi}
        />
        <StyledText style={styles.title} variant="b-ultra">
          Talk to Riya and get{' '}
          <StyledText
            style={{ color: colors.background.tidalGreen }}
            variant="h3"
          >
            curated matches daily
          </StyledText>
        </StyledText>
        <View style={styles.buttonRow}>
          <View style={styles.buttonItem}>
            <PrimaryButton
              borderWidth={0}
              icon={<ChatIcon color={colors.primary.yaleBlue} size={16} />}
              label={'Chat'}
              size="md"
              variant="white"
              onPress={onTapChat}
            />
          </View>
          <View style={styles.buttonItem}>
            <PrimaryButton
              borderWidth={0}
              icon={<PhoneIcon />}
              label={'Talk'}
              size="md"
              variant="aquaGreen"
              onPress={onPressTalk}
            />
          </View>
        </View>{' '}
      </View>
    </CardFrame>
  );
};

const styles = StyleSheet.create({
  bgImage: StyleSheet.absoluteFillObject,
  buttonItem: { flex: 1 },
  buttonRow: {
    flexDirection: 'row',
    gap: dimensions[5],
  },
  cardFrame: { borderWidth: 0 },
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
  title: { color: colors.background.arcticBlue, textAlign: 'center' },
  voiceAi: {
    height: 180,
    width: 200,
  },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[10],
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
});

export default MatchMakerIntroCard;
