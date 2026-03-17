import { ArrowIcon, HighlightedText, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import { colors, dimensions } from '@foundation';
import React from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { useOracleCuratedForYouQuery } from '@hooks';

const MatchMakerInfoSheet = ({
  onPress,
}: {
  onPress: (type: 'about_me' | 'ideal_match' | 'profile') => void;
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
  const title =
    'These people found your profile through our Personal Matchmaker - Riya and liked your profile.';
  const info = isHaveProfiles
    ? 'We’ve found some new matches based on your conversation with Riya'
    : showResume
    ? 'Looks like you didn’t finish. Complete chat to get BEST Match'
    : 'I’m Riya, your personal Matchmaker. I’ll help you find your BEST Match ';
  const buttonTitle = isHaveProfiles
    ? 'See profiles'
    : showResume
    ? 'Resume your talk'
    : 'Talk to Riya';

  const onPressCard = () => {
    const type = isHaveProfiles
      ? 'profile'
      : captureAboutMe || anyAboutMeData
      ? 'about_me'
      : 'ideal_match';
    onPress(type);
  };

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
          <FastImage
            source={require('@images/chat-screen/dating-coach.webp')}
            style={styles.coachImage}
          />
          <HighlightedText
            color={colors.common.white}
            colorVariant="b2-m"
            coloredWords={['BEST Match']}
            style={{ flex: 1 }}
            text={info}
            variant="b2-m"
            normalColor={
              showResume ? colors.common.white : colors.typography.onyx
            }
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
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[5],
  },
  wrapper: { gap: dimensions[5], paddingHorizontal: dimensions[5] },
});

export default React.memo(MatchMakerInfoSheet);
