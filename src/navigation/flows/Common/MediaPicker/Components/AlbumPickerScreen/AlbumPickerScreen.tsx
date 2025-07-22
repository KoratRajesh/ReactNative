import * as MediaLibrary from 'expo-media-library';

import {
  ActivityIndicator,
  Image,
  Linking,
  Platform,
  Pressable,
  View,
} from 'react-native';
import {
  ArrowIcon,
  CrossIcon,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useEffect, useState } from 'react';
import { useNavigation, useRoute } from '@react-navigation/native';

import { FlashList } from '@shopify/flash-list';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const AlbumPickerScreen = () => {
  const [albums, setAlbums] = useState(
    [] as {
      albumId?: string;
      albumAsset: string;
      albumName: string;
      count: number;
    }[]
  );

  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[10], bottom),
    paddingTop: Math.max(top, dimensions[14]),
  };
  const [hasLimitedAccess, setHasLimitedAccess] = useState(false);
  const route = useRoute();
  const navigation = useNavigation();
  const onSelectAlbum = route.params!['onSelectAlbum'];
  const getAlbums = async () => {
    const { assets, totalCount } = await MediaLibrary.getAssetsAsync({
      sortBy: 'creationTime',
      first: 2,
    });
    const getAssetUri = await MediaLibrary.getAssetInfoAsync(assets[0]);

    try {
      console.log('reached here');
      const albums = await MediaLibrary.getAlbumsAsync({
        includeSmartAlbums: true,
      });

      const list = [
        {
          albumAsset: assets.length > 0 ? getAssetUri?.localUri ?? '' : '',
          albumId: 'Recents',
          albumName: 'Recents',
          count: totalCount,
        },
      ];

      // Create an array of promises for processing albums in parallel
      const albumPromises = albums.map(async (album) => {
        const a = await MediaLibrary.getAssetsAsync({
          first: 1,
          album,
          sortBy: 'creationTime',
        });

        if (a.assets.length === 0) {
          return null;
        }

        let assetUri = a.assets[0].uri;
        if (Platform.OS === 'ios') {
          const hash = a.assets[0].uri.replace('ph://', '').split('/')[0];
          const ext = 'jpg';
          const changedUri = `assets-library://asset/asset.${ext}?id=${hash}&ext=${ext}`;
          assetUri = changedUri;
        }

        return {
          albumAsset: a.assets.length > 0 ? assetUri ?? '' : '',
          albumId: album.id,
          albumName: album.title,
          count: album.assetCount,
        };
      });

      // Wait for all album processing to complete in parallel
      const albumResults = await Promise.all(albumPromises);

      // Filter out null results and add to list
      const validAlbums = albumResults.filter((album) => album !== null);
      list.push(...validAlbums);

      console.log(list);
      setAlbums(list);
    } catch (error) {
      setHasLimitedAccess(true);
    }
  };

  useEffect(() => {
    try {
      console.log('getAlbums');
      getAlbums();
    } catch (error) {
      console.log(error);
    }
  }, []);

  return (
    <View
      style={[
        {
          flex: 1,
          backgroundColor: colors.common.black,
          gap: dimensions[4],
          paddingHorizontal: 20,
        },
        wrapperStyle,
      ]}
    >
      <View style={styles.header}>
        <TopNavIconButton
          colorScheme="white"
          size="md"
          icon={
            <CrossIcon color={colors.primary.yaleBlue} size={dimensions[4]} />
          }
          onPress={() => {
            navigation.goBack();
          }}
        />
        <StyledText
          variant="h3"
          style={{
            color: colors.monoVariants.chillGrey_3,
          }}
        >
          Select albums
        </StyledText>
      </View>
      {albums.length > 0 ? (
        <FlashList
          data={albums}
          ItemSeparatorComponent={() => (
            <View
              style={{
                height: 20,
              }}
            />
          )}
          renderItem={({ item }) => {
            return (
              <Pressable
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: dimensions[4],
                }}
                onPress={() => {
                  onSelectAlbum(item.albumId, item.albumName);
                  navigation.goBack();
                }}
              >
                <Image
                  source={{
                    uri: item.albumAsset,
                  }}
                  style={{
                    height: 72,
                    width: 72,
                    borderRadius: 8,
                  }}
                />
                <View
                  style={{
                    flexDirection: 'row',
                    flex: 1,
                    gap: dimensions[2],

                    alignItems: 'center',
                  }}
                >
                  <View
                    style={{
                      flex: 1,
                      alignContent: 'center',
                      gap: dimensions[1],
                    }}
                  >
                    <StyledText
                      variant="h4"
                      style={{
                        color: colors.common.white,
                      }}
                    >
                      {item.albumName}
                    </StyledText>
                    <StyledText
                      variant="b2-m"
                      style={{
                        color: colors.typography.onyx,
                      }}
                    >
                      {item.count}
                    </StyledText>
                  </View>
                  <View
                    style={{
                      marginLeft: 'auto',
                    }}
                  >
                    <ArrowIcon color={colors.background.tidalGreen} size={12} />
                  </View>
                </View>
              </Pressable>
            );
          }}
        />
      ) : hasLimitedAccess ? (
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
            gap: dimensions[4],
          }}
        >
          <StyledText
            variant="h4"
            style={{
              color: colors.typography.onyx,
            }}
          >
            Allow full access to see all the albums
          </StyledText>
          <Pressable
            style={styles.allowAccessButton}
            onPress={() => {
              Linking.openSettings();
            }}
          >
            <StyledText
              style={{
                color: colors.background.tidalGreen,
              }}
            >
              Allow access
            </StyledText>
          </Pressable>
        </View>
      ) : (
        <View
          style={{
            flex: 1,
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <ActivityIndicator color={colors.common.white} size={'large'} />
        </View>
      )}
    </View>
  );
};

export default AlbumPickerScreen;
