/* eslint-disable react/boolean-prop-naming */
import {
  BaseButton,
  HeartIcon,
  LockIcon,
  StyledGradientText,
  StyledText,
  UserIcon,
} from '@components';
import { GTMaruFont, borderRadii, colors, dimensions } from '@foundation';
import { Pressable, StyleSheet, View } from 'react-native';
import { useCallback, useEffect, useState } from 'react';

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
  //     : 'Share your story with Riya.';
  // const bottomInfo =
  //   selectedChip === 'ideal_match'
  //     ? `Riya uses this to find people you'll actually like.`
  //     : `The better Riya knows you, the better she matches.`;

  const showToggle = captureIdealMatch && captureAboutMe;

  const onPressContinue = () => {
    onPresHeader(selectedChip);
  };

  return (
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
          <View style={styles.contentIntroInsideWrap}>
            <View style={styles.introInfo}>
              <StyledText style={styles.introTileText} variant="h1">
                Meet Riya 👋
              </StyledText>
              <StyledGradientText
                colors={['#E1F5A2', '#8DCFA3']}
                style={styles.introSubtitleText}
                variant="h2"
              >
                Our AI matchmaker
              </StyledGradientText>
            </View>
            <StyledText style={styles.betaTag} variant="c1-m">
              BETA Version
            </StyledText>
            <FastImage
              source={require('@images/common/bot-riya.webp')}
              style={styles.botRiya}
            />

            <StyledText
              variant="b2-m"
              style={{
                color: colors.common.white,
                textAlign: 'center',
              }}
            >
              The more she knows about you, the better she can help you find
              your perfect match.
            </StyledText>
            <View
              style={{
                marginTop: dimensions[2],
                zIndex: 1000,
                marginHorizontal: dimensions[5],
              }}
            >
              <BaseButton label="Talk to Riya" onPress={onPressContinue} />
            </View>
          </View>
          <View style={styles.stayPrivate}>
            <LockIcon color={colors.typography.onyx} size={12} />
            <StyledText style={styles.stayPrivateText} variant="b2">
              {`Recordings stay private.`}
            </StyledText>
          </View>
        </View>
      </Pressable>
      {/* <View style={styles.descContainer}>
        <View style={styles.infoIconWrapper}>
          <InfoIcon color={colors.typography.typoSecondary} />
        </View>
        <StyledText style={styles.descText} variant="b2">
          {bottomInfo}
        </StyledText>
      </View> */}
    </View>
  );
};

export default MeetEmptyState;

const chipViewBg = '#04111B';
const chipBg = '#FFFFFF05';
const styles = StyleSheet.create({
  betaTag: {
    alignSelf: 'center',
    backgroundColor: colors.typography.vampireBlack,
    borderRadius: borderRadii.full,
    color: colors.background.tidalGreen,
    marginTop: dimensions[1],
    paddingHorizontal: dimensions[1],
    paddingVertical: dimensions[0.5],
  },
  bg1Gradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: dimensions[10],
  },
  bg2Gradient: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: dimensions[10] + 1,
  },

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

  contentIntroInsideWrap: {
    gap: dimensions[3],
    paddingVertical: dimensions[4],
  },
  contentWrap: {
    marginHorizontal: dimensions[5],
    padding: 2,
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
    gap: dimensions[2],
    marginBottom: dimensions[2],
  },
  introSubtitleText: {
    fontFamily: GTMaruFont.Medium,
    textAlign: 'center',
  },
  introTileText: { color: colors.common.white, textAlign: 'center' },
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
