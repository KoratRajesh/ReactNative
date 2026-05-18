import {
  ChatIcon,
  PhoneIcon,
  PrimaryButton,
  StyledGradientText,
  StyledText,
} from '@components';
import FastImage from '@d11/react-native-fast-image';
import {
  GTMaruFont,
  borderRadii,
  borderWidths,
  colors,
  dimensions,
} from '@foundation';
import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { MeetEmptyStateProps } from '../types';
import ToDoList from './ToDoList';

const MeetEmptyState = ({
  onPressCall,
  onPressChat,
  isShowIdealMatch,
  isShowAboutMe,
  isAnyAboutMeData,
  isAnyIdealMatchData,
  matchmakerTextVariant,
}: MeetEmptyStateProps) => {
  const [selectedChip, setSelectedChip] = useState<'ideal_match' | 'about_me'>(
    isShowIdealMatch ? 'ideal_match' : 'about_me'
  );

  const infoList = useMemo(
    () => [
      { title: 'Start talking', isCompleted: true },
      { title: 'Complete the conversation', isCompleted: false },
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

  useEffect(() => {
    if (isShowIdealMatch && !isShowAboutMe) {
      setSelectedChip('ideal_match');
    } else if (!isShowIdealMatch && isShowAboutMe) {
      setSelectedChip('about_me');
    }
  }, [isShowIdealMatch, isShowAboutMe]);

  if (!isShowAboutMe && !isShowIdealMatch) {
    return null;
  }

  const showResumeAboutMe = isAnyAboutMeData && isShowAboutMe;
  const showResumeIdealMatch = isAnyIdealMatchData && isShowIdealMatch;
  const showResume = showResumeAboutMe || showResumeIdealMatch;
  const info = showResumeAboutMe
    ? 'Looks like you didn’t finish. Complete your conversation to '
    : showResumeIdealMatch
    ? 'Just a few more answers to unlock your matches'
    : '';

  const button1Title = 'Chat';
  const button2Title = matchmakerTextVariant === 'B' ? 'Call' : 'Talk';
  return (
    <View style={styles.wrapper}>
      <View style={styles.insideWrap}>
        <View style={styles.contentWrap}>
          <View style={styles.contentIntroInsideWrap}>
            <FastImage
              resizeMode="contain"
              source={require('@images/common/match_maker_profile_picture.webp')}
              style={styles.botRiya}
            />
            {showResume ? (
              <>
                <StyledText style={styles.tDisabled} variant="b2">
                  {info}
                  {showResumeAboutMe ? (
                    <StyledText
                      style={{ color: colors.greenShades.gShadesGreen_8 }}
                      variant="b2"
                    >
                      {`get BEST MATCH`}
                    </StyledText>
                  ) : null}
                </StyledText>
                <ToDoList list={infoList} />
              </>
            ) : (
              <View style={styles.introInfo}>
                <StyledText style={styles.introTileText} variant="h2">
                  Hi I’m Riya
                </StyledText>
                <View style={styles.introSubtitleWrap}>
                  <StyledText style={styles.introTileText} variant="h2">
                    I’ll help you find your
                  </StyledText>
                  <StyledGradientText
                    colors={['#E1F5A2', '#8DCFA3']}
                    style={styles.introSubtitleText}
                    variant="h3"
                  >
                    BEST MATCH
                  </StyledGradientText>
                </View>
              </View>
            )}
            {!showResume && (
              <StyledText style={styles.take2Min} variant="c1-i">
                Will take ~2 min
              </StyledText>
            )}
          </View>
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
        </View>
      </View>
    </View>
  );
};

export default memo(MeetEmptyState);

const styles = StyleSheet.create({
  botRiya: {
    alignSelf: 'center',
    height: 180,
    width: 150,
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
  contentIntroInsideWrap: {
    gap: dimensions[5],
    paddingBottom: dimensions[24],
    paddingTop: dimensions[6],
  },
  contentWrap: {
    // backgroundColor: colors.typography.vampireBlack,
    borderBottomLeftRadius: dimensions[5],
    borderBottomRightRadius: dimensions[5],
    borderColor: colors.primary.blueShadesBlue_0,
    borderTopLeftRadius: dimensions[10],
    borderTopRightRadius: dimensions[10],
    borderWidth: borderWidths.normal,
    marginHorizontal: dimensions[5],
    overflow: 'hidden',
    paddingHorizontal: dimensions[4],
  },
  insideWrap: { gap: 20 },
  introInfo: {
    alignItems: 'center',
    gap: dimensions[4],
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
    fontFamily: GTMaruFont.Regular,
    fontSize: 17,
    lineHeight: 24,
    textAlign: 'center',
    width: '100%',
  },
  tDisabled: {
    color: colors.typography.tDisabled,
    textAlign: 'center',
  },
  take2Min: {
    alignSelf: 'center',
    backgroundColor: colors.common.black_32,
    borderRadius: borderRadii.full,
    color: colors.typography.tDisabled,
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[0.5],
  },
  wrapper: { flex: 1, justifyContent: 'center', top: -48 },
});
