import {
  ArrowDivider,
  ChatIcon,
  PhoneIcon,
  PrimaryButton,
  StyledText,
} from '@components';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors, dimensions, GTMaruFont } from '@foundation';
import { primitiveStorage } from '@storage';
import { MetaInfoStorageKeys } from '@storage/keys';
import { memo, useEffect, useState } from 'react';
import { ImageBackground, StyleSheet, View } from 'react-native';
import ToDoList from './ToDoList';

const MeetFooterVoiceCard = ({
  onPressCall,
  onPressChat,
  isCaptureIdealMatch,
  isCaptureAboutMe,
  isAnyAboutMeData,
  isAnyIdealMatchData,
}: {
  onPressCall: (type: 'ideal_match' | 'about_me') => void;
  onPressChat: (type: 'ideal_match' | 'about_me') => void;
  isCaptureIdealMatch: boolean;
  isCaptureAboutMe: boolean;
  isAnyAboutMeData: boolean;
  isAnyIdealMatchData: boolean;
  onSelectChip?: (type: 'ideal_match' | 'about_me') => void;
  matchmakerTextVariant: string;
}) => {
  const [lastUsedCta, setLastUsedCta] = useState<'chat' | 'call' | undefined>(
    primitiveStorage.getString(MetaInfoStorageKeys.MatchMakerLastUsedCta) as
      | 'chat'
      | 'call'
      | undefined
  );

  useEffect(() => {
    const listener = primitiveStorage.addOnValueChangedListener((key) => {
      if (key === MetaInfoStorageKeys.MatchMakerLastUsedCta) {
        setLastUsedCta(
          primitiveStorage.getString(
            MetaInfoStorageKeys.MatchMakerLastUsedCta
          ) as 'chat' | 'call' | undefined
        );
      }
    });
    return () => listener.remove();
  }, []);
  const [selectedChip, setSelectedChip] = useState<'ideal_match' | 'about_me'>(
    isCaptureIdealMatch ? 'ideal_match' : 'about_me'
  );

  useEffect(() => {
    if (isCaptureIdealMatch && !isCaptureAboutMe) {
      setSelectedChip('ideal_match');
    } else if (!isCaptureIdealMatch && isCaptureAboutMe) {
      setSelectedChip('about_me');
    }
  }, [isCaptureIdealMatch, isCaptureAboutMe]);

  if (!isCaptureAboutMe && !isCaptureIdealMatch) {
    return null;
  }
  const showResumeAboutMe = isAnyAboutMeData && isCaptureAboutMe;
  const showResumeIdealMatch = isAnyIdealMatchData && isCaptureIdealMatch;
  const showResume = showResumeAboutMe || showResumeIdealMatch;
  const button1Title = showResume && lastUsedCta === 'chat' ? 'Resume' : 'Chat';
  const button2Title = showResume && lastUsedCta === 'call' ? 'Resume' : 'Call';

  const title = showResumeAboutMe
    ? 'Want to find your best match? '
    : showResumeIdealMatch
    ? `Now let’s talk about your ideal match`
    : `Now let’s talk about you`;

  const subTitle = showResumeAboutMe ? 'Let’s continue our chat!' : '';
  const infoList = [
    { title: 'Start talking', isCompleted: true },
    { title: 'Complete the call', isCompleted: false },
    { title: 'Get new profiles daily', isCompleted: false },
  ];

  const onChatPress = () => {
    primitiveStorage.set(MetaInfoStorageKeys.MatchMakerLastUsedCta, 'chat');
    setLastUsedCta('chat');
    onPressChat(selectedChip);
  };

  const onCallPress = () => {
    primitiveStorage.set(MetaInfoStorageKeys.MatchMakerLastUsedCta, 'call');
    setLastUsedCta('call');
    onPressCall(selectedChip);
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.arrowDivider}>
        <ArrowDivider width={150} />
      </View>
      <ImageBackground
        source={require('@images/common/match-maker-background.webp')}
        style={styles.contentWrap}
        imageStyle={{
          borderRadius: borderRadii['2xl'],
        }}
      >
        <View style={styles.coachContainer}>
          <FastImage
            resizeMode="contain"
            source={require('@images/common/match_maker_profile_picture.webp')}
            style={styles.coachImage}
          />
          <StyledText
            variant="b1-m"
            style={{
              fontSize: showResume ? 14 : 17,
              color: colors.typography.tDisabled,
              fontFamily: GTMaruFont.Regular,
              textAlign: 'center',
            }}
          >
            {title}
            <StyledText
              style={{ color: colors.background.tidalGreen }}
              variant="b1-m"
            >
              {subTitle}
            </StyledText>
          </StyledText>
        </View>
        {showResume ? <ToDoList list={infoList} /> : null}
        <View style={styles.buttonContainer}>
          <View style={styles.buttonRow}>
            <View style={styles.buttonItem}>
              <PrimaryButton
                noShadow
                borderWidth={0}
                icon={<ChatIcon color={colors.common.white} size={16} />}
                label={button1Title}
                size="mdLgStreach"
                style={styles.buttonGap}
                variant="whiteTranslucent"
                onPress={onChatPress}
              />
            </View>
            <View style={styles.buttonItem}>
              <PrimaryButton
                noShadow
                borderWidth={0}
                icon={<PhoneIcon />}
                label={button2Title}
                size="mdLgStreach"
                style={styles.buttonGap}
                variant="aquaGreenTranslucent"
                onPress={onCallPress}
              />
            </View>
          </View>
        </View>
      </ImageBackground>
    </View>
  );
};

export default memo(MeetFooterVoiceCard);

const styles = StyleSheet.create({
  arrowDivider: {
    alignItems: 'center',
    opacity: 0.5,
    paddingBottom: dimensions[6],
  },
  buttonContainer: {
    borderColor: colors.primary.blueShadesBlue_0,
    borderTopWidth: 1,
    bottom: 0,
    gap: dimensions[5],
    height: 68,
    justifyContent: 'center',
    left: 0,
    paddingHorizontal: dimensions[3],
    position: 'absolute',
    right: 0,
  },
  buttonGap: { gap: 6 },
  buttonItem: { flex: 1 },
  buttonRow: {
    flexDirection: 'row',
    gap: dimensions[3],
  },
  coachContainer: {
    gap: dimensions[5],
  },
  coachImage: {
    alignSelf: 'center',
    aspectRatio: 96 / 80,
    borderRadius: borderRadii.lg,
    height: 96,
  },
  contentWrap: {
    borderColor: colors.primary.blueShadesBlue_1,
    borderRadius: borderRadii['2xl'],
    borderWidth: 1,
    gap: dimensions[5],
    marginHorizontal: dimensions[5],
    overflow: 'hidden',
    padding: dimensions[4],
    paddingBottom: 84,
    paddingTop: dimensions[6],
  },
  wrapper: {
    flex: 1,
    gap: 8,
    overflow: 'hidden',
    paddingVertical: dimensions[3],
  },
});
