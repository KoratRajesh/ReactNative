import {
  ChatIcon,
  HeartIcon,
  LockIcon,
  PhoneIcon,
  PrimaryButton,
  StyledGradientText,
  StyledText,
  UserIcon,
} from '@components';
import {
  GTMaruFont,
  borderRadii,
  borderWidths,
  colors,
  dimensions,
} from '@foundation';
import { Pressable, StyleSheet, View } from 'react-native';
import { useCallback, useEffect, useState } from 'react';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { ScrollView } from 'react-native-gesture-handler';
import { MeetEmptyStateProps } from '../types';
import ToDoList from './ToDoList';

const MeetEmptyState = ({
  onPressCall,
  onPressChat,
  isShowIdealMatch,
  isShowAboutMe,
  isAnyAboutMeData,
  isAnyIdealMatchData,
  onSelectChip,
}: MeetEmptyStateProps) => {
  const [selectedChip, setSelectedChip] = useState<'ideal_match' | 'about_me'>(
    isShowIdealMatch ? 'ideal_match' : 'about_me'
  );

  const showResumeAboutMe = isAnyAboutMeData && isShowAboutMe;
  const showResumeIdealMatch = isAnyIdealMatchData && isShowIdealMatch;
  const showResume = showResumeAboutMe || showResumeIdealMatch;
  const info = showResumeAboutMe
    ? 'Looks like you didn’t finish. Complete your conversation to get BEST Match'
    : showResumeIdealMatch
    ? 'Just a few more answers to unlock your matches'
    : '';

  useEffect(() => {
    if (isShowIdealMatch && !isShowAboutMe) {
      setSelectedChip('ideal_match');
    } else if (!isShowIdealMatch && isShowAboutMe) {
      setSelectedChip('about_me');
    }
  }, [isShowIdealMatch, isShowAboutMe]);

  const onPressOptionChip = useCallback(
    (type: 'ideal_match' | 'about_me') => {
      setSelectedChip(type);
      onSelectChip?.(type);
    },
    [onSelectChip]
  );

  if (!isShowAboutMe && !isShowIdealMatch) {
    return null;
  }

  const showToggle = isShowIdealMatch && isShowAboutMe;

  // const buttonTitle = showResume ? 'Resume talking' : 'Talk to riya';
  const button1Title = showResume ? 'Resume chat' : 'Chat';
  const button2Title = showResume ? 'Talk directly' : 'Talk directly';

  const onChatPress = () => {
    onPressChat(selectedChip);
  };

  const onCallPress = () => {
    onPressCall(selectedChip);
  };

  const infoList = [
    { title: 'Start talking', isCompleted: true },
    { title: 'Complete the conversation', isCompleted: false },
    { title: 'Get new profiles daily', isCompleted: false },
  ];

  return (
    <ScrollView
      contentContainerStyle={styles.contentContainerStyle}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.wrapper}>
        <View style={styles.insideWrap}>
          {!!showToggle && (
            <View style={styles.emptyState}>
              <View style={styles.chipsContainer}>
                <Pressable
                  style={[
                    styles.chip,
                    selectedChip === 'about_me' && styles.selectedChip,
                  ]}
                  onPress={() => onPressOptionChip('about_me')}
                >
                  <UserIcon
                    size={16}
                    color={
                      selectedChip === 'about_me'
                        ? colors.greenShades.matchRecCard
                        : colors.monoVariants.chillGrey_5
                    }
                  />
                  <StyledText
                    variant="b2-m"
                    style={[
                      styles.chipText,
                      selectedChip === 'about_me' && styles.selectedChipText,
                    ]}
                  >
                    About yourself
                  </StyledText>
                </Pressable>
                <Pressable
                  style={[
                    styles.chip,
                    selectedChip === 'ideal_match' && styles.selectedChip,
                  ]}
                  onPress={() => onPressOptionChip('ideal_match')}
                >
                  <HeartIcon
                    color={colors.common.white}
                    size={16}
                    fillColor={
                      selectedChip === 'ideal_match'
                        ? colors.greenShades.matchRecCard
                        : colors.monoVariants.chillGrey_5
                    }
                  />
                  <StyledText
                    variant="b2-m"
                    style={[
                      styles.chipText,
                      selectedChip === 'ideal_match' && styles.selectedChipText,
                    ]}
                  >
                    Your ideal match
                  </StyledText>
                </Pressable>
              </View>
            </View>
          )}
          <View style={styles.contentWrap}>
            <LinearGradient
              colors={['#000000', '#000000', '#04111B']}
              style={styles.bgGradient}
            />
            <View style={styles.contentIntroInsideWrap}>
              <FastImage
                resizeMode="contain"
                source={require('@images/common/bot-riya.webp')}
                style={styles.botRiya}
              />
              {showResume ? (
                <>
                  <StyledText style={styles.tDisabled} variant="b2">
                    {info}
                  </StyledText>
                  <ToDoList list={infoList} />
                </>
              ) : (
                <View style={styles.introInfo}>
                  <StyledText style={styles.introTileText} variant="h2">
                    Hi I’m Riya 👋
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
                      BEST Match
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
              <LinearGradient
                colors={['#093B5D', '#03253A']}
                style={StyleSheet.absoluteFillObject}
              />
              <View style={styles.buttonRow}>
                <View style={styles.buttonItem}>
                  <PrimaryButton
                    borderWidth={0}
                    label={button1Title}
                    size="md"
                    style={{ gap: 6 }}
                    variant="white"
                    icon={
                      <ChatIcon color={colors.primary.yaleBlue} size={16} />
                    }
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
          <View style={styles.privateRecordingWrap}>
            <LockIcon color={colors.typography.tDisabled} size={12} />
            <StyledText style={styles.privateRecordingText} variant="b2">
              Recordings stay private
            </StyledText>
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

export default MeetEmptyState;

const chipViewBg = '#04111B';
const chipBg = '#FFFFFF05';
const styles = StyleSheet.create({
  bgGradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: dimensions[10],
  },
  botRiya: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: 144,
  },
  buttonContainer: {
    bottom: 0,
    gap: dimensions[5],
    height: 68,
    justifyContent: 'center',
    left: 0,
    paddingHorizontal: dimensions[3],
    position: 'absolute',
    right: 0,
  },
  buttonItem: { flex: 1 },
  buttonRow: {
    flexDirection: 'row',
    gap: dimensions[2],
  },
  chip: {
    alignItems: 'center',
    backgroundColor: chipBg,
    borderRadius: borderRadii.full,
    flex: 1,
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'center',
    paddingVertical: dimensions[2],
  },
  chipText: {
    color: colors.monoVariants.chillGrey_5,
  },
  chipsContainer: {
    backgroundColor: chipViewBg,
    borderRadius: borderRadii.full,
    flexDirection: 'row',
    gap: dimensions[2],
    padding: dimensions[2],
  },
  contentContainerStyle: {
    paddingBottom: 80,
    paddingTop: 20,
  },
  contentIntroInsideWrap: {
    gap: dimensions[5],
    paddingBottom: dimensions[24],
    paddingTop: dimensions[3],
  },
  contentWrap: {
    borderBottomLeftRadius: dimensions[5],
    borderBottomRightRadius: dimensions[5],
    borderColor: colors.primary.blueShadesBlue_1,
    borderTopLeftRadius: dimensions[10],
    borderTopRightRadius: dimensions[10],
    borderWidth: borderWidths.normal,
    marginHorizontal: dimensions[5],
    overflow: 'hidden',
    paddingHorizontal: dimensions[4],
  },
  emptyState: {
    borderBottomLeftRadius: borderRadii.lg,
    borderBottomRightRadius: borderRadii.lg,
    gap: dimensions[3],
    overflow: 'hidden',
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[3],
    paddingTop: dimensions[1],
    width: '100%',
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
  privateRecordingText: {
    color: colors.typography.tDisabled,
    textAlign: 'center',
  },
  privateRecordingWrap: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.common.white_11,
    borderRadius: borderRadii.full,
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'center',
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
  },
  selectedChip: {
    backgroundColor: colors.common.white_17,
  },
  selectedChipText: {
    color: colors.greenShades.matchRecCard,
  },
  tDisabled: {
    color: colors.typography.tDisabled,
    textAlign: 'center',
  },
  take2Min: {
    alignSelf: 'center',
    backgroundColor: colors.common.white_8,
    borderRadius: borderRadii.full,
    color: colors.typography.tDisabled,
    paddingHorizontal: dimensions[1.5],
    paddingVertical: dimensions[0.5],
  },
  wrapper: { flex: 1, paddingBottom: 60, paddingTop: 10 },
});
