import { View } from 'react-native';
import {
  CircularTimer,
  OutlinedText,
  PrimaryButton,
  ScreenFrame,
  StyledText,
} from '@components';
import { borderRadii, dimensions } from '@foundation';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Props } from './types';
import {
  useFetchAvailableItems,
  useFetchInitData,
  useInterventionQueue,
  useOracleCuratedForYouQuery,
} from '@hooks';
import { colors } from '@foundation';
import { StyleSheet } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';
import { AnalyticsManager, EventEnum } from '@managers';
import { ScrollView } from 'react-native-gesture-handler';

const TIMER_SECONDS = 4;

const PremiumNudgeScreen = ({ navigation, route }: Props) => {
  const { interviewType } = route.params;
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top ?? 0, dimensions[14]) };

  const { processNextIntervention } = useInterventionQueue();
  const isCloseEnable = useRef(false);

  const onClose = () => {
    navigation.goBack();
  };

  const onTimeout = () => {
    isCloseEnable.current = true;
  };

  useEffect(() => {
    const navListener = navigation.addListener('beforeRemove', (e) => {
      processNextIntervention();
      if (!isCloseEnable.current) {
        e.preventDefault();
      }
    });

    return navListener;
  }, [navigation, processNextIntervention]);

  const lottieRef = useRef<AnimatedLottieView>(null);
  const { data: config } = useFetchInitData();
  const matchmakerTextVariant = config?.matchmakerTextVariant ?? 'A';

  const { data: availableItems } = useFetchAvailableItems();
  const { data: curatedForYou } = useOracleCuratedForYouQuery({});
  const reset_count = curatedForYou?.resetCount ?? 0;
  const matchMakerState = useMemo(() => {
    if (!curatedForYou) return 'both_not_started';
    const {
      anyAboutMeData,
      anyIdealMatchData,
      captureAboutMe,
      captureIdealMatch,
    } = curatedForYou;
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
  }, [curatedForYou]);

  const logEvent = useCallback(
    (eventName: string) => {
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchMakerIntroScreen,
        eventName,
        properties: {
          interview_type: interviewType,
          is_ai_search_bought:
            (availableItems?.itemsAvailable?.u1AiSearchReveal || 0) > 0,
          ai_search_balance:
            availableItems?.itemsAvailable?.u1AiSearchReveal || 0,
          cta: 'Try now',
          match_maker_state: matchMakerState,
          matchmaker_onboarding_variant:
            matchmakerTextVariant === 'B' ? 'call_and_chat' : 'only_call',
          cta_variant: matchmakerTextVariant,
          reset_count,
        },
      });
    },
    [
      reset_count,
      matchmakerTextVariant,
      availableItems?.itemsAvailable?.u1AiSearchReveal,
      interviewType,
      matchMakerState,
    ]
  );

  const firstTimeRef = useRef(true);
  const animationPlayedRef = useRef(false);
  useEffect(() => {
    if (!animationPlayedRef.current) {
      animationPlayedRef.current = true;
      lottieRef.current?.play();
    }
  }, []);

  useEffect(() => {
    if (firstTimeRef.current) {
      logEvent('Appeared');
      firstTimeRef.current = false;
    }
  }, [logEvent]);

  const onPressTryNow = () => {
    logEvent('Clicked');
    navigation.replace('ProfileVoiceInput', {
      type: interviewType ?? 'about_me',
      source: 'Match Maker Intro',
      matchMakerSource: 'match_maker_intro',
    });
  };

  return (
    <ScreenFrame screenName="ProfileVoiceInputIntro">
      <View style={styles.wrapper}>
        <LinearGradient
          colors={['#071F31', '#06131E']}
          style={styles.bgOverlay}
        />
        <FastImage
          source={require('@images/common/voice-input-bg.webp')}
          style={styles.bgOverlay}
        />
        <View style={[styles.header, wrapperStyle]}>
          <View style={styles.timerWrap}>
            <CircularTimer
              showCrossBorder
              borderColor={colors.common.white_17}
              crossStrokeWidth={1.2}
              seconds={TIMER_SECONDS}
              onClose={onClose}
              onTimeout={onTimeout}
            />
          </View>
          <OutlinedText variant="h2">Matchmaker</OutlinedText>
        </View>
        <ScrollView style={styles.scrollView}>
          <View style={styles.insideWrap}>
            <AnimatedLottieView
              ref={lottieRef}
              cacheComposition
              loop={false}
              source={require('@lottie/common/voice-input-intro.json')}
              style={styles.lottie}
            />
            <View style={styles.headerInfo}>
              <StyledText style={styles.betaTag} variant="b2">
                BETA version
              </StyledText>
              <StyledText style={styles.headerTitle} variant="b-ultra">
                Meet Riya, Your AI Matchmaker
              </StyledText>
            </View>
            <View style={{ gap: 20 }}>
              <View style={styles.infoWrap}>
                <FastImage
                  source={require('@images/common/talk-to-riya.webp')}
                  style={styles.infoIcon}
                />
                <StyledText style={styles.infoTitle} variant="b1">
                  Talk to riya about your story & dream match
                </StyledText>
              </View>
              <View style={styles.infoWrap}>
                <FastImage
                  source={require('@images/common/handpicks-profiles.webp')}
                  style={styles.infoIcon}
                />
                <StyledText style={styles.infoTitle} variant="b1">
                  {`Riya will help you find your "Best match"`}
                </StyledText>
              </View>
            </View>
          </View>
        </ScrollView>
        <View style={styles.bottomContainer}>
          <PrimaryButton
            label="Try now"
            variant="white"
            onPress={onPressTryNow}
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default PremiumNudgeScreen;

const infoTileBg = '#06121D';
const styles = StyleSheet.create({
  betaTag: {
    alignSelf: 'center',
    backgroundColor: colors.typography.vampireBlack,
    borderRadius: borderRadii.full,
    color: colors.greenShades.gShadesGreen_8,
    paddingHorizontal: dimensions[1],
  },
  bgOverlay: StyleSheet.absoluteFillObject,
  bottomContainer: {
    gap: 20,
    paddingHorizontal: dimensions[5],
  },
  header: {
    alignItems: 'center',
    paddingBottom: dimensions[3],
  },
  headerInfo: { gap: dimensions[3] },
  headerTitle: {
    color: colors.common.white,
    textAlign: 'center',
  },
  infoIcon: {
    height: 56,
    width: 70,
  },
  infoTitle: {
    color: colors.common.white,
    flex: 1,
  },
  infoWrap: {
    alignItems: 'center',
    backgroundColor: infoTileBg,
    borderRadius: borderRadii.md,
    flexDirection: 'row',
    gap: dimensions[1],
    padding: dimensions[2],
  },
  insideWrap: {
    flex: 1,
    gap: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
  lottie: {
    alignSelf: 'center',
    aspectRatio: 335 / 304,
    width: '100%',
  },
  scrollView: {
    flex: 1,
  },
  timerWrap: {
    aspectRatio: 1,
    bottom: dimensions[3],
    height: dimensions[8],
    left: dimensions[5],
    position: 'absolute',
  },
  wrapper: {
    backgroundColor: colors.common.black,
    flex: 1,
    gap: dimensions[3],
    paddingBottom: dimensions[7],
  },
});
