import {
  ChatIcon,
  PhoneIcon,
  PrimaryButton,
  StyledGradientText,
  StyledText,
} from '@components';
import { GTMaruFont, colors, dimensions } from '@foundation';
import { StyleSheet, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { SchmoozedYouMatchesScreenNavigationProp } from '../types';
import { useNavigation } from '@react-navigation/native';

const TryPersonalMatchMaker = ({
  isShowIdealMatch,
  isShowAboutMe,
  isAnyAboutMeData,
  isAnyIdealMatchData,
}: {
  isShowIdealMatch: boolean;
  isShowAboutMe: boolean;
  isAnyAboutMeData: boolean;
  isAnyIdealMatchData: boolean;
}) => {
  const navigation = useNavigation<SchmoozedYouMatchesScreenNavigationProp>();
  const showResumeAboutMe = isAnyAboutMeData && isShowAboutMe;
  const showResumeIdealMatch = isAnyIdealMatchData && isShowIdealMatch;
  const showResume = showResumeAboutMe || showResumeIdealMatch;
  if (!isShowAboutMe && !isShowIdealMatch) {
    return null;
  }
  const button1Title = 'Chat';
  const button2Title = showResume ? 'Talk directly' : 'Talk directly';

  const onChatPress = () => {
    setTimeout(() => {
      navigation.navigate('MatchMakerProfileChat', {
        type: isShowAboutMe ? 'about_me' : 'ideal_match',
        source: 'SY Empty State',
        onSuccess: () => {
          setTimeout(() => {
            navigation.navigate('Meet', {
              source: 'sy_empty_state',
            });
          }, 300);
        },
      });
    }, 100);
  };

  const onCallPress = () => {
    setTimeout(() => {
      navigation.navigate('ProfileVoiceInput', {
        type: isShowAboutMe ? 'about_me' : 'ideal_match',
        source: 'Match Maker',
        onSuccess: () => {
          setTimeout(() => {
            navigation.navigate('Meet', {
              source: 'sy_empty_state',
            });
          }, 300);
        },
      });
    }, 100);
  };

  return (
    <View style={styles.wrapper}>
      <StyledText style={styles.title}>Try Personal Matchmaker</StyledText>
      <View style={styles.contentWrap}>
        <LinearGradient
          colors={['#02090D', '#071C2C', '#082235']}
          locations={[0, 0.6, 1]}
          style={StyleSheet.absoluteFillObject}
        />
        <FastImage
          source={require('@images/common/voice-input-bg.webp')}
          style={styles.bgImage}
        />
        <View style={styles.contentIntroInsideWrap}>
          <FastImage
            resizeMode="contain"
            source={require('@images/common/bot-riya.webp')}
            style={styles.botRiya}
          />
          <View style={styles.introInfo}>
            <StyledText style={styles.introTileText}>Hi I’m Riya 👋</StyledText>
            <View style={styles.introSubtitleWrap}>
              <StyledText style={styles.introTileText}>
                I’ll help you find your
              </StyledText>
              <StyledGradientText
                colors={['#E1F5A2', '#8DCFA3']}
                style={styles.introSubtitleText}
              >
                BEST Match
              </StyledGradientText>
            </View>
          </View>
        </View>
        <View style={styles.buttonRow}>
          <View style={styles.buttonItem}>
            <PrimaryButton
              borderWidth={0}
              icon={<ChatIcon color={colors.primary.yaleBlue} size={16} />}
              label={button1Title}
              size="md"
              style={{ gap: 6 }}
              variant="white"
              onPress={onChatPress}
            />
          </View>
          <View style={styles.buttonItem}>
            <PrimaryButton
              borderWidth={0}
              icon={<PhoneIcon />}
              label={button2Title}
              size="md"
              style={{ gap: 6 }}
              variant="aquaGreen"
              onPress={onCallPress}
            />
          </View>
        </View>
      </View>
    </View>
  );
};

export default TryPersonalMatchMaker;

const styles = StyleSheet.create({
  bgImage: {
    bottom: 0,
    left: 0,
    opacity: 0.5,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  botRiya: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: 120,
  },
  buttonItem: { flex: 1 },
  buttonRow: {
    flexDirection: 'row',
    gap: dimensions[2],
  },
  contentIntroInsideWrap: {
    gap: dimensions[5],
  },
  contentWrap: {
    borderRadius: 20,
    flex: 1,
    gap: dimensions[5],
    justifyContent: 'center',
    overflow: 'hidden',
    paddingHorizontal: dimensions[5],
    width: '100%',
  },
  introInfo: {
    alignItems: 'center',
    gap: dimensions[3],
  },
  introSubtitleText: {
    fontFamily: GTMaruFont.Medium,
    paddingBottom: 8,
    textAlign: 'center',
    width: '100%',
  },
  introSubtitleWrap: {
    alignItems: 'center',
  },
  introTileText: {
    color: colors.common.white,
    textAlign: 'center',
  },
  title: {
    color: colors.typography.vampireBlack,
    fontFamily: GTMaruFont.ItalicBold,
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
  wrapper: {
    gap: dimensions[4],
    height: 360,
    marginHorizontal: dimensions[5],
  },
});
