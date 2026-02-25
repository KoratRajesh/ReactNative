import { ArrowDivider, HeartIcon, StyledText, UserIcon } from '@components';
import { Pressable, StyleSheet, View } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';
import { useCallback, useEffect, useState } from 'react';

import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';

const MeetFooterVoiceCard = ({
  onPressFooter,
  captureIdealMatch,
  captureAboutMe,
  onSelectChip,
}: {
  onPressFooter: (type: 'ideal_match' | 'about_me') => void;
  // eslint-disable-next-line react/boolean-prop-naming
  captureIdealMatch: boolean;
  // eslint-disable-next-line react/boolean-prop-naming
  captureAboutMe: boolean;
  onSelectChip?: (type: 'ideal_match' | 'about_me') => void;
}) => {
  const [selectedChip, setSelectedChip] = useState<'ideal_match' | 'about_me'>(
    captureIdealMatch ? 'ideal_match' : 'about_me'
  );

  useEffect(() => {
    if (captureIdealMatch && !captureAboutMe) {
      setSelectedChip('ideal_match');
    } else if (!captureIdealMatch && captureAboutMe) {
      setSelectedChip('about_me');
    }
  }, [captureIdealMatch, captureAboutMe]);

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
      ? 'Help Riya find your dream match.'
      : 'Share your story with Riya.';

  const showToggle = captureAboutMe && captureIdealMatch;

  return (
    <View style={styles.wrapper}>
      <View style={styles.arrowDivider}>
        <ArrowDivider width={150} />
      </View>
      <View style={styles.emptyState}>
        {/* <StyledText style={styles.emptyStateText} variant="b1">
          Hi I’m Riya. Your wingwoman
        </StyledText> */}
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
      <StyledText style={styles.updateText} variant="b1">
        {`Riya's not satisfied - she wants to know more about you!`}
      </StyledText>
      <Pressable
        style={styles.contentWrap}
        onPress={() => onPressFooter(selectedChip)}
      >
        <LinearGradient
          colors={['rgba(13, 59, 92, 0.4)', 'rgba(13, 59, 92, 0.2)']}
          style={styles.bg1Gradient}
        />
        <FastImage
          source={require('@images/common/voice-input-bg.webp')}
          style={styles.bgWrap}
        />
        <FastImage
          source={require('@images/chat-screen/dating-coach.webp')}
          style={styles.botRiya}
        />
        <StyledText style={styles.contentInsideText} variant="b-ultra">
          {title}
        </StyledText>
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
  },
  bg1Gradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: borderRadii.lg,
  },
  bgWrap: {
    borderRadius: borderRadii.lg,
    bottom: 0,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  botRiya: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: 56,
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
  contentInsideText: {
    color: colors.common.white,
    textAlign: 'center',
  },
  contentWrap: {
    gap: dimensions[5],
    marginHorizontal: dimensions[5],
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
  updateText: {
    color: colors.background.blueDisabled,
    paddingHorizontal: dimensions[5],
    textAlign: 'center',
  },
  wrapper: { flex: 1, gap: 28, paddingVertical: dimensions[3] },
});
