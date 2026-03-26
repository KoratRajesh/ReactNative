import { PrimaryButton, StyledText } from '@components';
import { View } from 'react-native';
import { colors, dimensions, GTMaruFont } from '@foundation';
import React, { useCallback, useMemo, useRef } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { ToDoList } from '../../Meet/components';
import {
  useFetchAvailableItems,
  useOracleCuratedForYouQuery,
  useUserDetailsQuery,
} from '@hooks';
import { SchmoozedYouMatchesScreenNavigationProp } from '../types';
import { useNavigation } from '@react-navigation/native';
import { AnalyticsManager, EventEnum } from '@managers';
import { Audio } from 'expo-av';

const EmptyMatchmaker = () => {
  const navigation = useNavigation<SchmoozedYouMatchesScreenNavigationProp>();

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
  const showSeeProfiles =
    !captureAboutMe && !captureIdealMatch && isHaveProfiles;
  const showResume = showResumeAboutMe || showResumeIdealMatch;
  const interviewType = captureAboutMe ? 'about_me' : 'ideal_match';

  const emptyText =
    interviewType === 'about_me'
      ? 'Talk to our Matchmaker to get profiles here'
      : 'Now tell Riya about your ideal match';
  const resumeText =
    interviewType === 'about_me'
      ? 'Looks like you didn’t finish. Complete chat to get BEST Match'
      : 'Just a few more answers to unlock your matches';
  const info = showSeeProfiles
    ? 'We’ve found some new matches based on your conversation with Riya'
    : showResume
    ? resumeText
    : emptyText;

  const buttonTitle = showSeeProfiles
    ? 'See profiles'
    : showResume
    ? 'Resume talking'
    : 'Talk to Riya';

  const infoList = [
    { title: 'Start talking', isCompleted: true },
    { title: 'Complete the call', isCompleted: false },
    { title: 'Get new profiles daily', isCompleted: false },
  ];

  const source = {
    normal: require('@images/chat-screen/dating-coach.webp'),
    girls: require('@images/common/girls-profiles.webp'),
    boys: require('@images/common/boys-profiles.webp'),
  };

  const { data: userDetails } = useUserDetailsQuery({});
  const hasFemale = userDetails?.matchWithGenders.includes('Female');
  const hasNonBinary = userDetails?.matchWithGenders.includes('Non-Binary');
  const image = () => {
    if (hasNonBinary || hasFemale) return source.girls;
    return source.boys;
  };

  const onSuccessCallback = useCallback(
    (props?: Record<string, unknown>) => {
      if (props?.['call_ended_by'] !== 'back_button') {
        navigation.navigate('Home', {
          screen: 'Meet',
          params: { source: 'match_maker_widget' },
        });
      }
    },
    [navigation]
  );

  const matchMakerState = useMemo(() => {
    if (anyAboutMeData && captureAboutMe) {
      return 'about_me_started_not_finished';
    }
    if (anyIdealMatchData && captureIdealMatch) {
      return 'ideal_match_started_not_finished';
    }
    if (!captureAboutMe && !captureIdealMatch) {
      return 'both_done';
    }
    return 'both_not_started';
  }, [anyAboutMeData, anyIdealMatchData, captureAboutMe, captureIdealMatch]);

  const { data: availableItems } = useFetchAvailableItems({});
  const totalReveals = useMemo(() => {
    return availableItems?.itemsAvailable?.u1AiSearchReveal || 0;
  }, [availableItems]);

  const voiceAnalytics = useMemo(() => {
    if (!(captureAboutMe || captureIdealMatch)) return {};
    const isResume =
      (anyAboutMeData && captureAboutMe) ||
      (anyIdealMatchData && captureIdealMatch);
    return {
      interview_type: captureAboutMe ? 'about_me' : 'ideal_match',
      cta: isResume ? 'Resume talking' : 'Talk to Riya',
    };
  }, [anyAboutMeData, anyIdealMatchData, captureAboutMe, captureIdealMatch]);

  const logMeetScreenEvent = useCallback(
    async (eventName: string, properties?: Record<string, unknown>) => {
      const { status: value } = await Audio.getPermissionsAsync();
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchMakerWidget,
        eventName,
        properties: {
          source: 'SY - Matchmaker - Empty State',
          flow: 'match_maker',
          is_ai_search_bought: totalReveals > 0,
          ai_search_balance: totalReveals,
          microphone_access_status: value,
          curation_id: curatedForYou?.curationId,
          match_maker_state: matchMakerState,
          ...voiceAnalytics,
          ...(properties ?? {}),
        },
      });
    },
    [curatedForYou?.curationId, matchMakerState, totalReveals, voiceAnalytics]
  );

  const onPress = () => {
    logMeetScreenEvent('Clicked');
    if (showSeeProfiles) {
      navigation.navigate('Home', {
        screen: 'Meet',
        params: { source: 'match_maker_widget' },
      });
    } else {
      navigation.navigate('ProfileVoiceInput', {
        type: interviewType,
        source: 'Schmoozed You',
        onSuccess: onSuccessCallback,
      });
    }
  };

  const appearedEventRef = useRef(false);
  useCallback(() => {
    if (appearedEventRef.current) return;
    logMeetScreenEvent('Appeared');
    appearedEventRef.current = true;
  }, [logMeetScreenEvent]);

  return (
    <View style={styles.wrapper}>
      <View style={styles.matchMakerCard}>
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
            <FastImage source={image()} style={styles.profilesImage} />
          ) : (
            <FastImage
              resizeMode="contain"
              source={source.normal}
              style={styles.coachImage}
            />
          )}
          <StyledText
            variant="h3"
            style={{
              fontSize: showResume ? 14 : 17,
              color: colors.common.white,
              fontFamily: GTMaruFont.Regular,
              textAlign: 'center',
            }}
          >
            {info}
          </StyledText>
        </View>
        {showResume && !showSeeProfiles ? <ToDoList list={infoList} /> : null}
        <PrimaryButton label={buttonTitle} size="lg" onPress={onPress} />
      </View>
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
  coachContainer: {
    gap: dimensions[5],
  },
  coachImage: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: 60,
  },
  matchMakerCard: {
    borderRadius: 40,
    gap: dimensions[5],
    overflow: 'hidden',
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[5],
  },
  profilesImage: {
    alignSelf: 'center',
    height: 90,
    width: 97,
  },
  wrapper: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: dimensions[4],
  },
});

export default React.memo(EmptyMatchmaker);
