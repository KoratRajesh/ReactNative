import { StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import LottieView from 'lottie-react-native';
import React from 'react';
import { View } from 'react-native';
import {
  Action,
  FirstProfileModalData,
  Media,
  ProgressMetaCamelCase,
} from './types';
import styles, { getProgressBarFillStyle } from './styles';

const FirstProfileModal = React.memo(
  ({
    data,
    handleAction,
  }: {
    data: FirstProfileModalData | null;
    handleAction: (action: Action) => void;
  }) => {
    const renderHeader = (
      imageLeft?: string,
      imageRight?: string,
      media?: Media,
      progressMeta?: ProgressMetaCamelCase
    ) => {
      if (media) {
        return (
          <View style={styles.mediaContainer}>
            <MediaPlayer media={media} />
          </View>
        );
      } else if (
        progressMeta &&
        progressMeta.current >= 0 &&
        imageLeft &&
        imageRight
      ) {
        return (
          <View style={styles.progressHeaderContainer}>
            <FastImage
              source={{ uri: imageLeft }}
              style={styles.progressImage}
            />
            <View style={styles.progressBarWrapper}>
              <View style={getProgressBarFillStyle(progressMeta.current)} />
            </View>
            <FastImage
              source={{ uri: imageRight }}
              style={styles.progressImage}
            />
          </View>
        );
      } else if (imageLeft && imageRight) {
        return (
          <View style={styles.twoImageContainer}>
            <FastImage
              source={{ uri: imageLeft }}
              style={styles.twoImageLeft}
            />
            <FastImage
              source={{ uri: imageRight }}
              style={styles.twoImageRight}
            />
          </View>
        );
      } else {
        return null;
      }
    };
    if (!data) {
      return null;
    }
    const { title, subtitle, cta, imageLeft, imageRight, media, progressMeta } =
      data;
    return (
      <LinearGradient
        colors={['#DBEDFF', '#FFFFFF']}
        end={[0, 1]}
        locations={[0, 1]}
        start={[0, 0]}
        style={styles.linearGradient}
      >
        {renderHeader(imageLeft, imageRight, media, progressMeta)}
        <View style={styles.contentContainer}>
          {!!title && (
            <StyledText style={styles.modalTitle} variant="h3">
              {title}
            </StyledText>
          )}
          {!!subtitle && (
            <StyledText style={styles.modalSubtitle} variant="b1-m">
              {subtitle}
            </StyledText>
          )}
        </View>
        {!!cta?.text && (
          <StyledText
            style={styles.ctaText}
            variant="b1-m"
            onPress={() => handleAction(cta.action)}
          >
            {cta.text}
          </StyledText>
        )}
      </LinearGradient>
    );
  }
);
export const MediaPlayer = React.memo(({ media }: { media: Media }) => {
  if (media.type === 'IMAGE') {
    return (
      <FastImage source={{ uri: media.url }} style={styles.mediaPlayerImage} />
    );
  } else if (media.type === 'LOTTIE') {
    return (
      <LottieView
        autoPlay
        cacheComposition
        loop
        resizeMode="contain"
        source={{ uri: media.url }}
        style={styles.lottieView}
      />
    );
  } else {
    return null;
  }
});
export default FirstProfileModal;
