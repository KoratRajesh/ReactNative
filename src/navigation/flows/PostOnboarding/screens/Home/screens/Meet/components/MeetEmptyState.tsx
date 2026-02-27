/* eslint-disable react/boolean-prop-naming */
import {
  HeartIcon,
  LockIcon,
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

  // const title =
  //   selectedChip === 'ideal_match'
  //     ? 'Help Riya find your dream match.'
  //     : 'Share your story with Riya';
  // const bottomInfo =
  //   selectedChip === 'ideal_match'
  //     ? `Riya uses this to find people you'll actually like.`
  //     : `The better Riya knows you, the better she matches.`;

  const showToggle = captureIdealMatch && captureAboutMe;

  const onPressContinue = () => {
    onPresHeader(selectedChip);
  };

  return (
    <ScrollView
      contentContainerStyle={styles.contentContainerStyle}
      showsVerticalScrollIndicator={false}
    >
      <View style={styles.wrapper}>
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
        <View style={styles.contentWrap}>
          <LinearGradient
            colors={['#000000', '#000000', '#04111B']}
            style={styles.bgGradient}
          />
          <View style={styles.contentIntroInsideWrap}>
            <View style={styles.introInfo}>
              <StyledText style={styles.introTileText} variant="h2">
                Meet Riya
              </StyledText>
              <StyledGradientText
                colors={['#E1F5A2', '#8DCFA3']}
                style={styles.introSubtitleText}
                variant="h2"
              >
                Our AI Matchmaker
              </StyledGradientText>
              <StyledText
                style={[styles.betaTag, { marginTop: 16 }]}
                variant="c1-m"
              >
                BETA Version
              </StyledText>
            </View>
            <FastImage
              resizeMode="contain"
              source={require('@images/common/bot-riya.webp')}
              style={styles.botRiya}
            />
            <StyledText style={styles.descText} variant="b2-m">
              The more she knows about you, the better she can help you find
              your perfect match.
            </StyledText>
            <PrimaryButton label="Talk to riya" onPress={onPressContinue} />
            <View style={styles.privateRecordingWrap}>
              <LockIcon color={colors.typography.onyx} size={12} />
              <StyledText style={styles.privateRecordingText} variant="b2">
                Recordings stay private
              </StyledText>
            </View>
          </View>
        </View>
        {/* <View style={styles.descContainer}>
        <View style={styles.infoIconWrapper}>
          <InfoIcon color={colors.typography.typoSecondary} />
        </View>
        <StyledText style={styles.descText} variant="b2">
          {bottomInfo}
        </StyledText>
      </View> */}
      </View>
    </ScrollView>
  );
};

export default MeetEmptyState;

const chipViewBg = '#04111B';
const chipBg = '#FFFFFF05';
const styles = StyleSheet.create({
  betaTag: {
    alignSelf: 'center',
    backgroundColor: colors.primary.blueShadesBlue_1,
    borderRadius: borderRadii.full,
    color: colors.greenShades.gShadesGreen_8,
    paddingHorizontal: dimensions[1.5],
    paddingVertical: dimensions[0.5],
  },
  bgGradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: dimensions[10],
  },
  botRiya: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: 160,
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
  },
  contentIntroInsideWrap: {
    gap: dimensions[7],
    paddingTop: dimensions[6],
  },
  contentWrap: {
    borderColor: colors.primary.blueShadesBlue_1,
    borderRadius: dimensions[10],
    borderWidth: borderWidths.normal,
    marginHorizontal: dimensions[5],
    overflow: 'hidden',
    paddingHorizontal: dimensions[4],
  },
  descText: {
    color: colors.common.white,
    textAlign: 'center',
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
  introInfo: {
    alignItems: 'center',
    gap: dimensions[1],
  },

  introSubtitleText: {
    fontFamily: GTMaruFont.Medium,
    textAlign: 'center',
    width: '100%',
  },

  introTileText: {
    color: colors.common.white,
    textAlign: 'center',
    width: '100%',
  },
  privateRecordingText: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  privateRecordingWrap: {
    alignItems: 'center',
    backgroundColor: colors.common.black,
    flexDirection: 'row',
    gap: dimensions[2],
    height: dimensions[8],
    justifyContent: 'center',
    marginHorizontal: -dimensions[4],
    marginTop: dimensions[2.5],
  },
  selectedChip: {
    backgroundColor: colors.common.white_17,
  },
  selectedChipText: {
    color: colors.greenShades.matchRecCard,
  },
  wrapper: { flex: 1, gap: 28 },
});
