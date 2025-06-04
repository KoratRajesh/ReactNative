import { FlatList, Pressable, View } from 'react-native';
import { Image, StyleSheet } from 'react-native';

import { Blurhash } from 'react-native-blurhash';
import FastImage from '@d11/react-native-fast-image';
import { Show } from '@components';
// import { StyledText } from '@components';
import { colors } from '@foundation';

const MemeCarousel = ({ memes, onPressMeme }) => {
  const renderMeme = ({ item, index }) => {
    const isVideo = item.contentType === 'video';

    return (
      <Pressable
        style={{
          marginRight: 8,
          overflow: 'hidden',
          borderRadius: 8,
          borderColor: colors.divider.dividerWhiteDiv,
          borderWidth: 1,
        }}
        onPress={() => {
          onPressMeme(index);
        }}
      >
        <Show
          when={!!item.contentBlurhash}
          fallback={
            <Image
              blurRadius={50}
              resizeMode="cover"
              source={{ uri: item.thumbnailUrl ?? '' }}
              style={{
                ...StyleSheet.absoluteFillObject,
                height: 52,
                width: 52,
                borderRadius: 8,
              }}
            />
          }
        >
          <Blurhash
            blurhash={item.contentBlurhash}
            style={{
              borderRadius: 8,
              height: 52,
              width: 52,
              ...StyleSheet.absoluteFillObject,
            }}
          />
        </Show>
        <Show
          when={!isVideo}
          fallback={
            <FastImage
              source={{
                uri: item.thumbnailUrl,
              }}
              style={{
                height: 52,
                width: 52,

                borderRadius: 8,
              }}
            />
          }
        >
          <FastImage
            resizeMode="contain"
            source={{
              uri: item.contentUrl,
            }}
            style={{
              height: 52,
              width: 52,

              borderRadius: 8,
            }}
          />
        </Show>
      </Pressable>
    );
  };

  return (
    <View
      style={{
        width: '100%',
        justifyContent: 'center',
        alignContent: 'center',
        alignItems: 'center',
      }}
    >
      <FlatList
        horizontal
        data={memes}
        renderItem={renderMeme}
        scrollEnabled={false}
      />
    </View>
  );
};

export default MemeCarousel;
