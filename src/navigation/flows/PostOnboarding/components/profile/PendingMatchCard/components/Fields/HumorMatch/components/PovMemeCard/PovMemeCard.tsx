import { LinearGradient } from 'expo-linear-gradient';
import { ReactNode, useCallback, useMemo } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Blurhash } from 'react-native-blurhash';
import FastImage from 'react-native-fast-image';

import type { IPovCardDetails } from '@api/v3/matches/types';
import {
  ColoredText,
  FullScreenIcon,
  IconButton,
  Show,
  StyledText,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useUserDetailsQuery } from '@hooks';

import styles from './styles';
import type { Props } from './types';
import { getVideoThumbnailUrl } from '@utils';
import { Image } from 'react-native';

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
  const thumbnailUrl = useMemo(() => {
    if (povItem.thumbnailUrl && povItem.thumbnailUrl.length > 0) {
      return povItem.thumbnailUrl;
    } else {
      return getVideoThumbnailUrl(povItem.contentUrl);
    }
  }, [povItem.contentUrl, povItem.thumbnailUrl]);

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
            size="sm"
            icon={
              <FullScreenIcon
                color={colors._newColors.common.black}
                size={dimensions[4]}
              />
            }
            onPress={showModal}
          />
        </View>
        <Show
          when={!!povItem.contentBlurhash}
          fallback={
            <Image
              blurRadius={50}
              resizeMode="cover"
              source={{ uri: thumbnailUrl }}
              style={StyleSheet.absoluteFillObject}
            />
          }
        >
          <Blurhash
            blurhash={povItem.contentBlurhash}
            style={StyleSheet.absoluteFillObject}
          />
        </Show>
        <FastImage
          resizeMode="contain"
          source={{ uri: thumbnailUrl }}
          style={styles.povMeme}
        />
        {/* Add video here */}
        <Show when={isVideo}>
          <FastImage
            source={require('@images/UGCFlow/MemePreview.webp')}
            style={styles.previewIcon}
          />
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
    variant == 'blue'
      ? colors._newColors.others.paleBlue
      : colors._newColors.greenShades.matchRecCard;

  return (
    <View style={[styles.footer, { backgroundColor }]}>
      <LinearGradient colors={['#102E42', '#000000']} style={styles.insights}>
        <View style={styles.innerInsights}>
          <FastImage
            source={{ uri: matchProfilePhoto }}
            style={styles.profilePicture}
          />
          <ColoredText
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
  <View style={styles.tooltipWrapper}>
    <StyledText style={{ textAlign: 'center' }} variant="b2-m">
      {header}
    </StyledText>
  </View>
);
