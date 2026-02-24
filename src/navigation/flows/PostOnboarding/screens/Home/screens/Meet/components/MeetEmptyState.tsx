/* eslint-disable react/boolean-prop-naming */
import {
  HeartIcon,
  InfoIcon,
  LockIcon,
  StyledText,
  UserIcon,
} from '@components';
import { Pressable, StyleSheet, View } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';
import { useCallback, useState } from 'react';

import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';

const MeetEmptyState = ({
  onPresHeader,
  captureIdealMatch,
  captureAboutMe,
  onSelectChip,
}: {
  onPresHeader: (type: 'ideal_match' | 'about_me') => void;
  captureIdealMatch: boolean;
  captureAboutMe: boolean;
  onSelectChip?: (type: 'ideal_match' | 'about_me') => void;
}) => {
  const [selectedChip, setSelectedChip] = useState<'ideal_match' | 'about_me'>(
    captureIdealMatch ? 'ideal_match' : 'about_me'
  );

  const onPressOptionChip = useCallback(
    (type: 'ideal_match' | 'about_me') => {
      setSelectedChip(type);
      onSelectChip?.(type);
    },
    [onSelectChip]
  );

  if (!captureAboutMe && !captureIdealMatch) {
    return null;
  }

  const title =
    selectedChip === 'ideal_match'
      ? "Talk to Riya. She'll figure out your perfect match."
      : 'Tell Riya what people should know about you.';
  const bottomInfo =
    selectedChip === 'ideal_match'
      ? `Riya uses this to find people you'll actually like.`
      : `The better Riya knows you, the better she matches.`;

  const showToggle = captureIdealMatch && captureAboutMe;

  return (
    <View style={styles.wrapper}>
      <View style={styles.emptyState}>
        <LinearGradient
          colors={['#06272B', '#051820']}
          style={styles.bgOverlay}
        />
        <StyledText style={styles.emptyStateText} variant="b1">
          Hi I’m Riya. Your wingwoman
        </StyledText>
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
        onPress={() => onPresHeader(selectedChip)}
      >
        <LinearGradient
          colors={['rgba(13, 59, 92, 0.4)', 'rgba(13, 59, 92, 0.2)']}
          style={styles.bg1Gradient}
        />
        <View style={styles.contentInside}>
          <LinearGradient
            colors={['rgba(0, 0, 0, 0.8)', 'rgba(4, 17, 27, 0.6)']}
            style={styles.bg2Gradient}
          />
          <StyledText style={styles.contentInsideText} variant="h3">
            {title}
          </StyledText>
          <FastImage
            source={require('@images/common/bot-riya.webp')}
            style={styles.botRiya}
          />
          <View style={styles.micAction}>
            <View pointerEvents="none" style={styles.micIconInner}>
              <FastImage
                source={require('@images/common/microphone.webp')}
                style={styles.micIcon}
              />
            </View>
            <StyledText style={styles.infoText} variant="b2">
              Tap to talk
            </StyledText>
          </View>
          <View style={styles.stayPrivate}>
            <LockIcon color={colors.typography.onyx} size={12} />
            <StyledText style={styles.stayPrivateText} variant="b2">
              {`Recordings stay private.`}
            </StyledText>
          </View>
        </View>
      </Pressable>
      <View style={styles.descContainer}>
        <View style={styles.infoIconWrapper}>
          <InfoIcon color={colors.typography.typoSecondary} />
        </View>
        <StyledText style={styles.descText} variant="b2">
          {bottomInfo}
        </StyledText>
      </View>
    </View>
  );
};

export default MeetEmptyState;

const chipViewBg = '#04111B';
const chipBg = '#FFFFFF05';
const styles = StyleSheet.create({
  bg1Gradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: dimensions[10],
  },
  bg2Gradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: dimensions[10] + 1,
  },
  bgOverlay: StyleSheet.absoluteFillObject,
  botRiya: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: 180,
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
  contentInside: {
    borderRadius: dimensions[10],
    gap: dimensions[4],
    overflow: 'hidden',
  },
  contentInsideText: {
    color: colors.common.white,
    paddingBottom: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[6],
    textAlign: 'center',
  },
  contentWrap: {
    marginHorizontal: dimensions[5],
    padding: 2,
  },
  descContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    paddingHorizontal: dimensions[5],
  },
  descText: {
    color: colors.typography.typoSecondary,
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
  emptyStateText: {
    color: colors.background.arcticBlue,
    textAlign: 'center',
  },
  infoIconWrapper: {
    transform: [{ rotate: '180deg' }],
  },
  infoText: {
    color: colors.typography.typoSecondary,
  },
  micAction: {
    alignItems: 'center',
    gap: dimensions[3],
    paddingVertical: dimensions[2],
  },
  micIcon: {
    aspectRatio: 1,
    height: dimensions[8],
  },
  micIconInner: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.greenShades.gShadesGreen_9,
    borderRadius: 35,
    height: dimensions[15],
    justifyContent: 'center',
  },
  selectedChip: {
    backgroundColor: colors.common.white_17,
  },
  selectedChipText: {
    color: colors.greenShades.matchRecCard,
  },
  stayPrivate: {
    alignItems: 'center',
    backgroundColor: colors.common.black,
    borderRadius: borderRadii.lg,
    flexDirection: 'row',
    gap: dimensions[1],
    justifyContent: 'center',
    paddingVertical: dimensions[2],
  },
  stayPrivateText: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  wrapper: { flex: 1, gap: 28 },
});
