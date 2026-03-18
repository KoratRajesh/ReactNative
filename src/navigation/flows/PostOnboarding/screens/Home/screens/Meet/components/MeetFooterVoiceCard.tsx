import {
  ArrowDivider,
  HeartIcon,
  PrimaryButton,
  StyledText,
  UserIcon,
} from '@components';
import { Pressable, StyleSheet, View } from 'react-native';
import { borderRadii, colors, dimensions, GTMaruFont } from '@foundation';
import { useCallback, useEffect, useState } from 'react';

import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import ToDoList from './ToDoList';

const MeetFooterVoiceCard = ({
  onPressFooter,
  isCaptureIdealMatch,
  isCaptureAboutMe,
  onSelectChip,
  isAnyAboutMeData,
  isAnyIdealMatchData,
}: {
  onPressFooter: (type: 'ideal_match' | 'about_me') => void;
  isCaptureIdealMatch: boolean;
  isCaptureAboutMe: boolean;
  isAnyAboutMeData: boolean;
  isAnyIdealMatchData: boolean;
  onSelectChip?: (type: 'ideal_match' | 'about_me') => void;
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

  const onPressOptionChip = useCallback(
    (type: 'ideal_match' | 'about_me') => {
      setSelectedChip(type);
      onSelectChip?.(type);
    },
    [onSelectChip]
  );

  if (!isCaptureAboutMe && !isCaptureIdealMatch) {
    return null;
  }

  const showToggle = isCaptureAboutMe && isCaptureIdealMatch;
  const showResumeAboutMe = isAnyAboutMeData && isCaptureAboutMe;
  const showResumeIdealMatch = isAnyIdealMatchData && isCaptureIdealMatch;
  const showResume = showResumeAboutMe || showResumeIdealMatch;
  const buttonTitle = showResume ? 'Resume talking' : 'Talk to Riya';

  const title = showResumeAboutMe
    ? 'Looks like you didn’t finish. Complete chat to get BEST Match'
    : showResumeIdealMatch
    ? `Just a few more answers to unlock your matches`
    : `Now tell Riya about your ideal match`;

  const infoList = [
    { title: 'Start talking', isCompleted: true },
    { title: 'Complete the call', isCompleted: false },
    { title: 'Get new profiles daily', isCompleted: false },
  ];

  return (
    <View style={styles.wrapper}>
      <View style={styles.arrowDivider}>
        <ArrowDivider width={150} />
      </View>
      <View style={styles.emptyState}>
        {!!showToggle && (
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
        )}
      </View>
      <Pressable
        style={styles.contentWrap}
        onPress={() => onPressFooter(selectedChip)}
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
            resizeMode="contain"
            source={require('@images/chat-screen/dating-coach.webp')}
            style={styles.coachImage}
          />
          <StyledText
            variant="h3"
            style={{
              fontSize: showResume ? 14 : 17,
              color: colors.common.white,
              fontFamily: GTMaruFont.Regular,
              textAlign: 'center',
            }}
          >
            {title}
          </StyledText>
        </View>
        {showResume ? <ToDoList list={infoList} /> : null}
        <PrimaryButton
          label={buttonTitle}
          size="lg"
          onPress={() => onPressFooter(selectedChip)}
        />
      </Pressable>
    </View>
  );
};

export default MeetFooterVoiceCard;

const chipViewBg = '#051B23';
const chipBg = '#FFFFFF05';
const styles = StyleSheet.create({
  arrowDivider: {
    alignItems: 'center',
    opacity: 0.5,
  },
  bgImage: {
    bottom: 0,
    left: 0,
    opacity: 0.5,
    position: 'absolute',
    right: 0,
    top: 0,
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
  coachContainer: {
    gap: dimensions[5],
  },
  coachImage: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: 60,
  },
  contentWrap: {
    borderRadius: 40,
    gap: dimensions[5],
    marginHorizontal: dimensions[5],
    overflow: 'hidden',
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[5],
    padding: dimensions[4],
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
  selectedChip: {
    backgroundColor: colors.common.white_17,
  },
  selectedChipText: {
    color: colors.greenShades.matchRecCard,
  },
  wrapper: { flex: 1, gap: 8, paddingVertical: dimensions[3] },
});
