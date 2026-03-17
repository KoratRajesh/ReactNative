import { PrimaryButton, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import { colors, dimensions } from '@foundation';
import React, { useCallback } from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { ToDoList } from '../../Meet/components';
import { useOracleCuratedForYouQuery } from '@hooks';
import { SchmoozedYouMatchesScreenNavigationProp } from '../types';
import { useNavigation } from '@react-navigation/native';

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
  const info = isHaveProfiles
    ? 'We’ve found some new matches based on your conversation with Riya'
    : showResume
    ? resumeText
    : emptyText;

  const buttonTitle = isHaveProfiles
    ? 'See profiles'
    : showResume
    ? 'Resume your talk'
    : 'Talk to Riya';

  const infoList = [
    { title: 'Start talking', isCompleted: true },
    { title: 'Finish the chat', isCompleted: false },
    { title: 'Get new profiles everyday', isCompleted: false },
  ];

  const onSuccessCallback = useCallback(
    (props?: Record<string, unknown>) => {
      if (props?.['call_ended_by'] !== 'back_button') {
        navigation.navigate('Home', { screen: 'Meet' });
      }
    },
    [navigation]
  );

  const onPress = () => {
    if (isHaveProfiles) {
      navigation.navigate('Home', { screen: 'Meet' });
    } else {
      navigation.navigate('ProfileVoiceInput', {
        type: interviewType,
        source: 'Schmoozed You',
        onSuccess: onSuccessCallback,
      });
    }
  };

  return (
    <View style={styles.wrapper}>
      <Pressable
        style={[
          styles.matchMakerCard,
          {
            gap: isHaveProfiles || showResume ? dimensions[5] : dimensions[6],
          },
        ]}
        onPress={onPress}
      >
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
          <FastImage
            source={require('@images/chat-screen/dating-coach.webp')}
            style={styles.coachImage}
          />
          <StyledText
            style={{ color: colors.common.white, textAlign: 'center' }}
          >
            {info}
          </StyledText>
        </View>
        {showResume && !isHaveProfiles ? <ToDoList list={infoList} /> : null}
        <PrimaryButton label={buttonTitle} size="lg" onPress={onPress} />
      </Pressable>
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
    gap: dimensions[3],
  },
  coachImage: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: 60,
  },
  matchMakerCard: {
    borderRadius: 40,
    overflow: 'hidden',
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[5],
  },
  wrapper: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: dimensions[4],
  },
});

export default React.memo(EmptyMatchmaker);
