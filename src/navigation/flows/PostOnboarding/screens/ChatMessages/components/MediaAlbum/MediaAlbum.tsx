import React from 'react';
import {
  View,
  StyleSheet,
  Pressable,
  StyleProp,
  ViewStyle,
} from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { StyledText } from '@components';
import { colors, borderRadii } from '@foundation';
import type { Media } from '@types';

interface MediaAlbumProps {
  content: Media[];
  width: number;
  onPressItem?: (index: number) => void;
}

const MediaAlbum: React.FC<MediaAlbumProps> = ({
  content,
  width,
  onPressItem,
}) => {
  const count = content.length;
  const gap = 4;
  const albumWidth = width;
  const halfWidth = (albumWidth - gap) / 2;

  const renderImage = (
    item: Media,
    index: number,
    style: StyleProp<ViewStyle>,
    showCount?: boolean
  ) => {
    return (
      <Pressable key={index} style={style} onPress={() => onPressItem?.(index)}>
        <FastImage
          resizeMode="cover"
          source={{ uri: item.url }}
          style={StyleSheet.absoluteFill}
        />
        {showCount && count > 4 ? (
          <View style={styles.overlay}>
            <StyledText style={styles.countText} variant="h3">
              +{count - 4}
            </StyledText>
          </View>
        ) : null}
      </Pressable>
    );
  };

  if (count === 1) {
    return null; // Should be handled by single image logic
  }

  if (count === 2) {
    return (
      <View
        style={[
          styles.container,
          { width: albumWidth, height: albumWidth, flexDirection: 'row' },
        ]}
      >
        {renderImage(content[0], 0, {
          width: halfWidth,
          height: albumWidth,
          marginRight: gap,
        })}
        {renderImage(content[1], 1, { width: halfWidth, height: albumWidth })}
      </View>
    );
  }

  if (count === 3) {
    return (
      <View
        style={[styles.container, { width: albumWidth, height: albumWidth }]}
      >
        {renderImage(content[0], 0, {
          width: albumWidth,
          height: halfWidth,
          marginBottom: gap,
        })}
        <View style={{ flexDirection: 'row' }}>
          {renderImage(content[1], 1, {
            width: halfWidth,
            height: halfWidth,
            marginRight: gap,
          })}
          {renderImage(content[2], 2, { width: halfWidth, height: halfWidth })}
        </View>
      </View>
    );
  }

  // 4 or more
  return (
    <View style={[styles.container, { width: albumWidth, height: albumWidth }]}>
      <View style={{ flexDirection: 'row', marginBottom: gap }}>
        {renderImage(content[0], 0, {
          width: halfWidth,
          height: halfWidth,
          marginRight: gap,
        })}
        {renderImage(content[1], 1, { width: halfWidth, height: halfWidth })}
      </View>
      <View style={{ flexDirection: 'row' }}>
        {renderImage(content[2], 2, {
          width: halfWidth,
          height: halfWidth,
          marginRight: gap,
        })}
        {renderImage(
          content[3],
          3,
          { width: halfWidth, height: halfWidth },
          count > 4
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: borderRadii.sm,
    overflow: 'hidden',
  },
  countText: {
    color: colors.common.white,
  },
  overlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    backgroundColor: colors.common.black_30,
    justifyContent: 'center',
  },
});

export default MediaAlbum;
