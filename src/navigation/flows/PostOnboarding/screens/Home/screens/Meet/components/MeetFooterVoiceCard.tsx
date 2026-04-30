import {
  ArrowDivider,
  ChatIcon,
  PhoneIcon,
  PrimaryButton,
  StyledText,
} from '@components';
import { StyleSheet, View } from 'react-native';
import { colors, dimensions, GTMaruFont } from '@foundation';
import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import FastImage from '@d11/react-native-fast-image';
import ToDoList from './ToDoList';

const MeetFooterVoiceCard = ({
  onPressCall,
  onPressChat,
  isCaptureIdealMatch,
  isCaptureAboutMe,
  isAnyAboutMeData,
  isAnyIdealMatchData,
  matchmakerTextVariant,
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

  const infoList = useMemo(
    () => [
      { title: 'Start talking', isCompleted: true },
      { title: 'Complete the call', isCompleted: false },
      { title: 'Get new profiles daily', isCompleted: false },
    ],
    []
  );

  const onChatPress = useCallback(() => {
    onPressChat(selectedChip);
  }, [onPressChat, selectedChip]);

  const onCallPress = useCallback(() => {
    onPressCall(selectedChip);
  }, [onPressCall, selectedChip]);

  if (!isCaptureAboutMe && !isCaptureIdealMatch) {
    return null;
  }
  const showResumeAboutMe = isAnyAboutMeData && isCaptureAboutMe;
  const showResumeIdealMatch = isAnyIdealMatchData && isCaptureIdealMatch;
  const showResume = showResumeAboutMe || showResumeIdealMatch;
  const button1Title = 'Chat';
  const button2Title = matchmakerTextVariant === 'B' ? 'Call her' : 'Talk';

  const title = showResumeAboutMe
    ? 'Looks like you didn’t finish. Complete chat to get BEST Match'
    : showResumeIdealMatch
    ? `Just a few more answers to unlock your matches`
    : `Now tell Riya about your ideal match`;

  return (
    <View style={styles.wrapper}>
      <View style={styles.arrowDivider}>
        <ArrowDivider width={150} />
      </View>
      <View style={styles.contentWrap}>
        <View style={styles.coachContainer}>
          <FastImage
            resizeMode="contain"
            source={require('@images/common/riya-beta.webp')}
            style={styles.coachImage}
          />
          <StyledText
            variant="h3"
            style={[
              styles.coachTitle,
              showResume ? styles.coachTitleSmall : styles.coachTitleLarge,
            ]}
          >
            {title}
          </StyledText>
        </View>
        {showResume ? <ToDoList list={infoList} /> : null}
        <View style={styles.buttonContainer}>
          <View style={styles.buttonRow}>
            <View style={styles.buttonItem}>
              <PrimaryButton
                borderWidth={0}
                icon={<ChatIcon color={colors.primary.yaleBlue} size={16} />}
                label={button1Title}
                size="md"
                style={styles.buttonGap}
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
                style={styles.buttonGap}
                variant="aquaGreen"
                onPress={onCallPress}
              />
            </View>
          </View>
        </View>
      </View>
    </View>
  );
};

export default memo(MeetFooterVoiceCard);

const styles = StyleSheet.create({
  arrowDivider: {
    alignItems: 'center',
    opacity: 0.5,
    paddingBottom: dimensions[5],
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
    gap: dimensions[2],
  },
  coachContainer: {
    gap: dimensions[5],
  },
  coachImage: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: 60,
  },
  coachTitle: {
    color: colors.typography.tDisabled,
    fontFamily: GTMaruFont.Regular,
    textAlign: 'center',
  },
  coachTitleLarge: {
    fontSize: 17,
  },
  coachTitleSmall: {
    fontSize: 14,
  },
  contentWrap: {
    backgroundColor: colors.typography.vampireBlack,
    borderRadius: 20,
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    borderWidth: 1,
    gap: dimensions[5],
    marginHorizontal: dimensions[5],
    overflow: 'hidden',
    paddingBottom: 84,
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[5],
    padding: dimensions[4],
  },
  wrapper: { flex: 1, gap: 8, paddingVertical: dimensions[3] },
});
