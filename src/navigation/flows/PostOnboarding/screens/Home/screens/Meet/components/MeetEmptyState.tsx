import {
  ChatIcon,
  PhoneIcon,
  PrimaryButton,
  StyledGradientText,
  StyledText,
} from '@components';
import VideoContent from '@components/oasis/VideoContent/VideoContent';
import { GTMaruFont, borderRadii, colors, dimensions } from '@foundation';
import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { primitiveStorage } from '@storage';
import { MetaInfoStorageKeys } from '@storage/keys';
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
}: MeetEmptyStateProps) => {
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
    ? 'Want to see profiles that match your type?'
    : showResumeIdealMatch
    ? 'Want to find your best match?'
    : '';
  const subInfo = 'Let’s continue our chat!';

  const button1Title = showResume && lastUsedCta === 'chat' ? 'Resume' : 'Chat';
  const button2Title = showResume && lastUsedCta === 'call' ? 'Resume' : 'Call';
  return (
    <View style={styles.wrapper}>
      <View style={styles.insideWrap}>
        <View style={styles.contentWrap}>
          <View style={styles.contentIntroInsideWrap}>
            <View style={styles.botRiyaWrapper}>
              <VideoContent
                muted
                repeat
                resizeMode="cover"
                source={require('@assets/videos/riya-video.mp4')}
                style={styles.botRiya}
              />
            </View>
            <View style={{ height: dimensions[8] }} />
            {showResume ? (
              <>
                <StyledText style={styles.tDisabled} variant="b1-m">
                  {info}
                  {showResumeAboutMe ? (
                    <StyledText
                      style={{ color: colors.background.tidalGreen }}
                      variant="b1-m"
                    >
                      {' '}
                      {subInfo}
                    </StyledText>
                  ) : null}
                </StyledText>
                <View style={{ height: dimensions[5] }} />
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
                Takes ~2 min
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
    aspectRatio: 0.8,
    height: 180,
  },
  botRiyaWrapper: {
    alignSelf: 'center',
    aspectRatio: 0.8,
    borderRadius: borderRadii.lg,
    height: 180,
    overflow: 'hidden',
  },
  buttonContainer: {
    borderColor: colors.primary.blueShadesBlue_0,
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
    gap: dimensions[4],
  },
  contentIntroInsideWrap: {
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
    // borderWidth: borderWidths.normal,
    marginHorizontal: dimensions[5],
    overflow: 'hidden',
    paddingHorizontal: dimensions[4],
  },
  insideWrap: { gap: 20 },
  introInfo: {
    alignItems: 'center',
    gap: dimensions[2],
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
    marginTop: dimensions[2],
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[0.5],
  },
  wrapper: { flex: 1, justifyContent: 'center', top: -48 },
});
