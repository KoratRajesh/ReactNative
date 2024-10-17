import FastImage from 'react-native-fast-image';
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
            source={{
              uri: meta.icons[0].content,
            }}
            style={{
              height: 32,
              width: 32,
              borderRadius: 4,
            }}
          />
          <FastImage
            source={{
              uri: meta.icons[1].content,
            }}
            style={{
              width: 16,
              height: 16,
              borderRadius: 8,
              position: 'absolute',
              top: 20,
              right: 0,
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
            resizeMode="stretch"
            source={{
              uri: meta.icons[0].content,
            }}
            style={{
              backgroundColor: colors.red,
              height: 32,
              width: 32,
              borderRadius: 16,
            }}
          />
          <FastImage
            source={{
              uri: meta.icons[1].content,
            }}
            style={{
              width: 16,
              height: 16,
              borderRadius: 8,
              position: 'absolute',
              top: 20,
              right: 0,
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
