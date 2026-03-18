import { ArrowIcon, HighlightedText, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import { colors, dimensions } from '@foundation';
import React from 'react';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { useOracleCuratedForYouQuery, useUserDetailsQuery } from '@hooks';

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
    ? 'Riya found some new matches for you'
    : showResume
    ? 'Looks like you didn’t finish. Complete chat to get BEST Match'
    : 'I’m Riya, your personal Matchmaker. I’ll help you find your BEST Match ';
  const buttonTitle = isHaveProfiles
    ? 'See profiles'
    : showResume
    ? 'Resume your talk'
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
          {isHaveProfiles ? (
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
