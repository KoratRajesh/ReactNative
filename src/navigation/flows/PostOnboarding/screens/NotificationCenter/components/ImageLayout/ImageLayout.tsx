import FastImage from '@d11/react-native-fast-image';
import { NotificationCenterItem } from '@hooks';
import { View } from 'react-native';
import { colors } from '@foundation';

const ImageLayout = ({
  meta,
}: {
  meta: NotificationCenterItem['iconMeta'];
}) => {
  switch (meta.layout) {
    case 'SQUARE_BADGE':
      return (
        <View
          style={{
            overflow: 'visible',
          }}
        >
          <FastImage
            resizeMode="cover"
            source={{
              uri: meta.icons[0].content,
            }}
            style={{
              height: 36,
              width: 36,
              borderRadius: 4,
            }}
          />
          <FastImage
            source={{
              uri: meta.icons[1].content,
            }}
            style={{
              width: 18,
              height: 18,
              borderRadius: 9,
              position: 'absolute',
              top: 24,
              right: -4,
            }}
          />
        </View>
      );
    case 'CIRCLE_BADGE':
      return (
        <View
          style={{
            overflow: 'visible',
          }}
        >
          <FastImage
            resizeMode="cover"
            source={{
              uri: meta.icons[0].content,
            }}
            style={{
              height: 36,
              width: 36,
              borderRadius: 18,
            }}
          />
          <FastImage
            source={{
              uri: meta.icons[1].content,
            }}
            style={{
              width: 18,
              height: 18,
              borderRadius: 9,
              position: 'absolute',
              top: 22,
              right: -4,
            }}
          />
        </View>
      );
    case 'DIAGONAL_CIRCLE_BADGE':
      return (
        <View
          style={{
            height: 36,
            width: 36,
          }}
        >
          <FastImage
            source={{
              uri: meta.icons[0].content,
            }}
            style={{
              height: 24,
              width: 24,
              borderRadius: 12,
              backgroundColor: colors.red,
            }}
          />
          <FastImage
            source={{
              uri: meta.icons[1].content,
            }}
            style={{
              width: 24,
              height: 24,
              backgroundColor: colors.red,
              borderRadius: 12,
              position: 'absolute',
              bottom: 0,
              right: 4,
            }}
          />
        </View>
      );
    case 'POLL':
      return (
        <View
          style={{
            overflow: 'visible',
          }}
        />
      );
  }
  return <View />;
};

export default ImageLayout;
