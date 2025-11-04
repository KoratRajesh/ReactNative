import { StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors, dimensions } from '@foundation';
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
          <View style={{ width: 60, height: 80 }}>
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
          <View
            style={{
              padding: dimensions[2],
              borderRadius: borderRadii.full,
              backgroundColor: colors.background.white,
              flexDirection: 'row',
              alignItems: 'center',
            }}
          >
            <FastImage
              source={{ uri: imageLeft }}
              style={{ width: 32, height: 32 }}
            />
            <View
              style={{
                marginVertical: dimensions[2],
                height: 6,
                borderRadius: borderRadii.sm,
                overflow: 'hidden',
                flex: 1,
                backgroundColor: colors.divider.dividerWhiteDiv,
                marginHorizontal: dimensions[2],
              }}
            >
              <View
                style={{
                  width: progressMeta.current + '%',
                  height: '100%',
                  backgroundColor: colors.primary.yaleBlue,
                  borderRadius: borderRadii.sm,
                }}
              />
            </View>
            <FastImage
              source={{ uri: imageRight }}
              style={{ width: 32, height: 32 }}
            />
          </View>
        );
      } else if (imageLeft && imageRight) {
        return (
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <FastImage
              source={{ uri: imageLeft }}
              style={{ width: 48, height: 48, borderRadius: 24 }}
            />
            <FastImage
              source={{ uri: imageRight }}
              style={{
                width: 48,
                height: 48,
                borderRadius: 24,
                marginLeft: -dimensions[2],
              }}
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
        style={{
          paddingHorizontal: dimensions[5],
          paddingBottom: dimensions[8],
        }}
      >
        {renderHeader(imageLeft, imageRight, media, progressMeta)}
        <View style={{ marginTop: dimensions[5] }}>
          {!!title && (
            <StyledText style={{ flexShrink: 1 }} variant="h3">
              {title}
            </StyledText>
          )}
          {!!subtitle && (
            <StyledText
              variant="b1-m"
              style={{
                color: colors.typography.onyx,
                marginTop: dimensions[1],
                flexShrink: 1,
              }}
            >
              {subtitle}
            </StyledText>
          )}
        </View>
        {!!cta?.text && (
          <StyledText
            style={{ color: colors.primary.yaleBlue, marginTop: dimensions[5] }}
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
      <FastImage
        source={{ uri: media.url }}
        style={{ width: '100%', height: '100%' }}
      />
    );
  } else if (media.type === 'LOTTIE') {
    return (
      <LottieView
        autoPlay
        cacheComposition
        loop
        resizeMode="contain"
        source={{ uri: media.url }}
        style={{ flex: 1 }}
      />
    );
  } else {
    return null;
  }
});
export default FirstProfileModal;
