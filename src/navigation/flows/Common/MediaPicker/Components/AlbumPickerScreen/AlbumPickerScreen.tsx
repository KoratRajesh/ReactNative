import { CrossIcon, StyledText, TopNavIconButton } from '@components';
import { colors, dimensions } from '@foundation';
import { FlatList, View } from 'react-native';
import * as MediaLibrary from 'expo-media-library';
import { useEffect, useState } from 'react';
import FastImage from 'react-native-fast-image';
import styles from './styles';
const AlbumPickerScreen = () => {
  const [albums, setAlbums] = useState(
    [] as {
      albumId: string;
      albumAsset: string;
      albumName: string;
      count: number;
    }[]
  );

  const getAlbums = async () => {
    MediaLibrary.getAlbumsAsync().then((val) => {
      for (const album of val) {
        MediaLibrary.getAssetsAsync({
          first: 1,
          album,
        }).then(async (a) => {
          const getAssetUri = await MediaLibrary.getAssetInfoAsync(a.assets[0]);
          setAlbums((prev) => {
            return [
              ...prev,
              {
                albumAsset:
                  a.assets.length > 0 ? getAssetUri.localUri ?? '' : '',
                albumId: album.id,
                albumName: album.title,
                count: album.assetCount,
              },
            ];
          });
        });
      }
    });
  };

  useEffect(() => {
    getAlbums();
  }, []);

  return (
    <View>
      <View style={styles.header}>
        <TopNavIconButton
          colorScheme="white"
          icon={<CrossIcon color={colors.fernGreen} size={dimensions[4]} />}
          size="md"
        />
        <StyledText
          variant="h3"
          style={{
            color: colors.flashWhiteExtraLight,
          }}
        >
          Select albums
        </StyledText>
      </View>
      <FlatList
        data={albums}
        ItemSeparatorComponent={() => (
          <View
            style={{
              height: 12,
            }}
          />
        )}
        renderItem={({ item }) => {
          return (
            <View
              style={{
                flexDirection: 'row',
                alignItems: 'center',
                gap: dimensions[4],
              }}
            >
              <FastImage
                source={{
                  uri: item.albumAsset,
                }}
                style={{
                  height: 72,
                  width: 72,
                }}
              />
              <View>
                <StyledText
                  variant="h4"
                  style={{
                    color: colors.white,
                  }}
                >
                  {item.albumName}
                </StyledText>
                <StyledText
                  variant="b2-m"
                  style={{
                    color: colors.onyx,
                  }}
                >
                  {item.count}
                </StyledText>
              </View>
            </View>
          );
        }}
      />
    </View>
  );
};

export default AlbumPickerScreen;
