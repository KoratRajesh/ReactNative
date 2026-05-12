import { ArrowIcon, HighlightedText, Show, StyledText } from '@components';
import { Platform, Pressable, View } from 'react-native';
import { colors, dimensions } from '@foundation';
import React, { useCallback, useEffect, useMemo, useRef } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import {
  useFetchAvailableItems,
  useFetchInitData,
  useOracleCuratedForYouQuery,
  useUserDetailsQuery,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { check, PERMISSIONS, RESULTS } from 'react-native-permissions';

const MatchMakerInfoSheet = ({
  onPress,
  from,
}: {
  onPress: (type: 'about_me' | 'ideal_match' | 'profile') => void;
  from: 'SY - Matchmaker - Tag' | 'Match Card - Tag';
}) => {
  const { data: curatedForYou } = useOracleCuratedForYouQuery({});
  const isHaveProfiles =
    (curatedForYou?.categories?.reduce(
      (acc, category) => acc + category.profiles.length,
      0
    ) ?? 0) > 0;
  const captureAboutMe = curatedForYou?.captureAboutMe ?? false;
  const captureIdealMatch = curatedForYou?.captureIdealMatch ?? false;
  const anyAboutMeData = curatedForYou?.anyAboutMeData ?? false;
  const anyIdealMatchData = curatedForYou?.anyIdealMatchData ?? false;

  const showResumeAboutMe = anyAboutMeData && captureAboutMe;
  const showResumeIdealMatch = anyIdealMatchData && captureIdealMatch;
  const showResume = showResumeAboutMe || showResumeIdealMatch;
  const showSeeProfiles =
    !captureAboutMe && !captureIdealMatch && isHaveProfiles;
  const title =
    'These people found your profile through our Personal Matchmaker - Riya and liked your profile.';
  const info = showSeeProfiles
    ? 'Riya found some new matches for you'
    : showResume
    ? 'Looks like you didn’t finish. Complete chat to get BEST Match'
    : 'I’m Riya, your personal Matchmaker. I’ll help you find your BEST Match ';
  const buttonTitle = showSeeProfiles
    ? 'See profiles'
    : showResume
    ? 'Resume talking'
    : 'Talk to Riya';

  const source = {
    normal: require('@images/chat-screen/dating-coach.webp'),
    boys: require('@images/common/boys-profiles.webp'),
    girls: require('@images/common/girls-profiles.webp'),
  };

  const { data: userDetails } = useUserDetailsQuery({});
  const hasFemale = userDetails?.matchWithGenders.includes('Female');
  const hasNonBinary = userDetails?.matchWithGenders.includes('Non-Binary');
  const image = () => {
    if (hasNonBinary || hasFemale) return source.girls;
    return source.boys;
  };

  const hideMatchMaker = useMemo(() => {
    if (!curatedForYou) return true;
    return (
      !isHaveProfiles &&
      !curatedForYou.captureAboutMe &&
      !curatedForYou.captureIdealMatch
    );
  }, [curatedForYou, isHaveProfiles]);

  const onPressCard = () => {
    const type = showSeeProfiles
      ? 'profile'
      : captureAboutMe || anyAboutMeData
      ? 'about_me'
      : 'ideal_match';
    logMeetScreenEvent('Clicked');
    onPress(type);
  };

  const { data: availableItems } = useFetchAvailableItems({});
  const totalReveals = useMemo(() => {
    return availableItems?.itemsAvailable?.u1AiSearchReveal || 0;
  }, [availableItems]);

  const reset_count = curatedForYou?.resetCount ?? 0;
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

  const voiceAnalytics = useMemo(() => {
    if (!(captureAboutMe || captureIdealMatch)) return {};
    return {
      interview_type: captureAboutMe ? 'Tell me about you' : 'Describe Match',
    };
  }, [captureAboutMe, captureIdealMatch]);

  const { data: config } = useFetchInitData();
  const matchmakerTextVariant = config?.matchmakerTextVariant ?? 'A';

  const logMeetScreenEvent = useCallback(
    async (eventName: string, properties?: Record<string, unknown>) => {
      const micPermission = Platform.OS === 'ios' ? PERMISSIONS.IOS.MICROPHONE : PERMISSIONS.ANDROID.RECORD_AUDIO;
      const permStatus = await check(micPermission);
      const value = permStatus === RESULTS.GRANTED ? 'granted' : permStatus;
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchMakerWidget,
        eventName,
        properties: {
          source: from,
          flow: 'match_maker',
          is_ai_search_bought: totalReveals > 0,
          ai_search_balance: totalReveals,
          microphone_access_status: value,
          curation_id: curatedForYou?.curationId,
          match_maker_state: matchMakerState,
          cta: buttonTitle,
          matchmaker_onboarding_variant:
            matchmakerTextVariant === 'B' ? 'call_and_chat' : 'only_call',
          cta_variant: matchmakerTextVariant,
          reset_count,
          ...voiceAnalytics,
          ...(properties ?? {}),
        },
      });
    },
    [
      reset_count,
      matchmakerTextVariant,
      from,
      buttonTitle,
      curatedForYou?.curationId,
      matchMakerState,
      totalReveals,
      voiceAnalytics,
    ]
  );

  const appearedEventRef = useRef(false);
  useEffect(() => {
    if (appearedEventRef.current) return;
    logMeetScreenEvent('Appeared');
    appearedEventRef.current = true;
  }, [logMeetScreenEvent]);

  return (
    <View style={styles.wrapper}>
      <HighlightedText
        color={colors.primary.blueShadesBlue_4}
        colorVariant="b1-m"
        coloredWords={['Personal Matchmaker - Riya']}
        normalColor={colors.typography.onyx}
        style={{ textAlign: 'center', flex: 1 }}
        text={title}
        variant="b1-m"
      />
      <Show when={!hideMatchMaker}>
        <Pressable style={styles.matchMakerCard} onPress={onPressCard}>
          <LinearGradient
            colors={['#02090D', '#071C2C', '#082235']}
            locations={[0, 0.6, 1]}
            style={StyleSheet.absoluteFillObject}
          />
          <FastImage
            source={require('@images/common/voice-input-bg.webp')}
            style={styles.bgImage}
          />
          <View style={styles.coachContainer}>
            {showSeeProfiles ? (
              <FastImage
                resizeMode="contain"
                source={image()}
                style={styles.profilesImage}
              />
            ) : (
              <FastImage
                resizeMode="contain"
                source={source.normal}
                style={styles.coachImage}
              />
            )}
            <HighlightedText
              color={colors.common.white}
              colorVariant="b2-m"
              coloredWords={['BEST Match', 'new matches for you']}
              normalColor={colors.typography.tDisabled}
              style={{ flex: 1 }}
              text={info}
              variant="b2"
            />
          </View>
          <View style={styles.bottomButton}>
            <StyledText
              style={{ color: colors.background.tidalGreen }}
              variant="b2-m"
            >
              {buttonTitle}
            </StyledText>
            <ArrowIcon color={colors.background.tidalGreen} size={12} />
          </View>
        </Pressable>
      </Show>
    </View>
  );
};

const styles = StyleSheet.create({
  bgImage: {
    bottom: 0,
    left: 0,
    opacity: 0.5,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  bottomButton: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 4,
    justifyContent: 'center',
  },
  coachContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  coachImage: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: 60,
  },
  matchMakerCard: {
    borderRadius: 24,
    gap: dimensions[3],
    overflow: 'hidden',
    padding: dimensions[3],
  },
  profilesImage: {
    alignSelf: 'center',
    height: 46,
    width: 50,
  },
  wrapper: { gap: dimensions[5], paddingHorizontal: dimensions[5] },
});

export default React.memo(MatchMakerInfoSheet);
