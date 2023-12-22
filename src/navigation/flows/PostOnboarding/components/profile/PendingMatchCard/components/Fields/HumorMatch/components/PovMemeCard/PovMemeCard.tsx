import { ReactNode, useCallback, useState } from 'react';
import { Pressable, View, StyleSheet } from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import FastImage from 'react-native-fast-image';
import { ResizeMode } from 'expo-av';
import AnimatedLottieView from 'lottie-react-native';
import { Blurhash } from 'react-native-blurhash';

import {
  FullScreenIcon,
  IconButton,
  Show,
  StyledText,
  VideoContent,
} from '@components';
import { useUserDetailsQuery, useVideoPlayQuery } from '@hooks';
import { colors, dimensions } from '@foundation';
import type { IPovCardDetails } from '@api/v3/matches/types';

import styles from './styles';
import type { Props } from './types';

// POV Meme Card
const wordsToHighlightInPov = ['bookmarked', 'related', 'liked', 'shared'];

const MemeCard = ({
  variant,
  showModal,
  onPressPrev,
  onPressNext,
  matchProfilePhoto,
  version,
  povItem,
}: Props) => {
  const isVideo = povItem.contentType === 'video';
  const [loading, setLoading] = useState(false);
  const { data: isMuted } = useVideoPlayQuery({
    select: (data) => data.isMuted,
  });

  const toggleMute = useCallback(() => {
    if (!isVideo) return;
    showModal();
  }, [isVideo, showModal]);

  let footer: ReactNode = null;
  switch (povItem.cardType) {
    case 'common_insights':
      footer = (
        <CommonInsightsFooter
          cardDetails={povItem.cardDetails}
          matchProfilePhoto={matchProfilePhoto}
          variant={variant}
        />
      );
      break;
    case 'schmooze_predicts':
      footer = (
        <GenericFooter
          prompt={povItem.cardDetails.schmoozePredicts?.prompt ?? ''}
        />
      );
      break;
    default:
      footer = <GenericFooter prompt={povItem.prompt ?? ''} />;
      break;
  }

  return (
    <Pressable style={{ flex: 1 }} onPress={toggleMute}>
      <View style={styles.povContainer}>
        <Pressable
          style={[styles.actionButtons, styles.previousButton]}
          onPress={onPressPrev}
        />
        <Pressable
          style={[styles.actionButtons, styles.nextButton]}
          onPress={onPressNext}
        />
        <View style={styles.fullScreenIcon}>
          <IconButton
            colorScheme="white"
            icon={<FullScreenIcon color={colors.black} size={dimensions[4]} />}
            size="sm"
            onPress={showModal}
          />
        </View>
        <Show when={loading}>
          <View style={styles.loaderWrapper}>
            <AnimatedLottieView
              autoPlay
              loop
              source={require('@lottie/common/loader.json')}
              style={styles.lottie}
            />
          </View>
        </Show>
        <Blurhash
          blurhash={povItem.contentBlurhash}
          style={StyleSheet.absoluteFillObject}
        />
        {/* Add video here */}
        <Show
          when={isVideo}
          fallback={
            <FastImage
              resizeMode="contain"
              source={{ uri: povItem.contentUrl }}
              style={styles.povMeme}
            />
          }
        >
          <>
            <FastImage
              source={require('@images/UGCFlow/MemePreview.webp')}
              style={{
                height: 40,
                width: 40,
                position: 'absolute',
                left: '45%',
                top: '45%',
                zIndex: 1,
              }}
            />
            <VideoContent
              isLooping
              isMuted={isMuted}
              resizeMode={ResizeMode.CONTAIN}
              shouldPlay={false}
              source={{ uri: povItem.contentUrl }}
              style={styles.povMeme}
              onLoad={() => setLoading(false)}
              onLoadStart={() => setLoading(true)}
            />
          </>
        </Show>
        <LinearGradient
          end={[0, 1]}
          locations={[0, 0.0727, 0.1197, 0.1627]}
          start={[0, 0]}
          style={styles.gradient}
          colors={[
            'rgba(0, 0, 0, 0.40)',
            'rgba(0, 0, 0, 0.08)',
            'rgba(0, 0, 0, 0.02)',
            'rgba(0, 0, 0, 0.00)',
          ]}
        />
      </View>
      {footer}
      <Show when={povItem.cardType === 'schmooze_predicts' || version == 0}>
        <View style={styles.predictionTooltip}>
          <HeaderTooltip
            header={
              povItem.cardType === 'schmooze_predicts'
                ? povItem.cardDetails.schmoozePredicts?.promptHeader ?? ''
                : 'Schmooze Predicts...'
            }
          />
        </View>
      </Show>
    </Pressable>
  );
};

export default MemeCard;

export const GenericFooter = ({ prompt }: { prompt: string }) => {
  return (
    <LinearGradient
      colors={['#102E42', '#000000']}
      style={styles.upperDodgeContainer}
    >
      <StyledText numberOfLines={2} style={styles.dodgeText} variant="b2-m">
        {prompt}
      </StyledText>
    </LinearGradient>
  );
};

export const CommonInsightsFooter = ({
  variant,
  cardDetails,
  matchProfilePhoto,
}: {
  variant: 'blue' | 'green';
  cardDetails: IPovCardDetails;
  matchProfilePhoto: string;
}) => {
  const { data: userMedia } = useUserDetailsQuery({
    select: (data) => data.userMedia,
  });
  const profilePicture = userMedia?.[0]?.photoUrl ?? '';
  const backgroundColor =
    variant == 'blue' ? colors.paleBlue : colors.darkGreen;

  return (
    <View style={[styles.footer, { backgroundColor }]}>
      <LinearGradient colors={['#102E42', '#000000']} style={styles.insights}>
        <View style={styles.innerInsights}>
          <FastImage
            source={{ uri: matchProfilePhoto }}
            style={styles.profilePicture}
          />
          <HighlightedText
            highLightWords={wordsToHighlightInPov}
            text={cardDetails.commonInsights?.prompt ?? ''}
          />
          <FastImage
            source={{ uri: profilePicture }}
            style={styles.profilePicture}
          />
        </View>
      </LinearGradient>
    </View>
  );
};

const HeaderTooltip = ({ header }: { header: string }) => (
  <View
    style={{
      paddingHorizontal: 6,
      paddingVertical: 4,
      backgroundColor: colors.tidalGreen,
      alignItems: 'center',
      borderRadius: 12,
    }}
  >
    <StyledText
      style={{ textAlign: 'center', fontWeight: 'bold' }}
      variant="b2-m"
    >
      {header}
    </StyledText>
  </View>
);

const HighlightedText = ({
  text,
  highLightWords,
}: {
  text: string;
  highLightWords: string[];
}) => {
  const words = text.split(' ');
  return (
    <View
      style={{
        flexDirection: 'row',
        flex: 1,
        flexWrap: 'wrap',
        justifyContent: 'center',
      }}
    >
      {words.map((word, index) => (
        <StyledText
          key={index}
          variant="b2-m"
          style={{
            fontWeight: highLightWords.includes(word) ? 'bold' : 'normal',
            color: highLightWords.includes(word)
              ? colors.tidalGreen
              : colors.white,
            textAlign: 'center',
          }}
        >
          {word}{' '}
        </StyledText>
      ))}
    </View>
  );
};
