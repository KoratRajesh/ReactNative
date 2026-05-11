import * as MediaLibrary from 'expo-media-library';

import { AnalyticsManager, EventEnum } from '@managers';
import { Logger, QueryKeyGenerator } from '@utils';

import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { useInfiniteQuery } from '@tanstack/react-query';

// import ImageResizer from '@bam.tech/react-native-image-resizer';

// import FastImage from '@d11/react-native-fast-image';
// import { Dimensions } from 'react-native';
const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

export type GalleryMediaItem = {
  uri: string;
  id: string;
  fileName: string;
  height: number;
  width: number;
  score?: string;
  photoTimestamp?: string;
};

// const height = Dimensions.get('screen').width / 4;

const useAlbumMediaQuery = ({
  album,
  selectedPhotos,
}: {
  album: string;
  selectedPhotos?: GalleryMediaItem[];
}) => {
  const mediaQuery = useInfiniteQuery({
    queryKey: QueryKeyGenerator.AlbumMedia(album),
    queryFn: async ({ pageParam }) => {
      try {
        if (selectedPhotos && selectedPhotos.length) {
          return {
            assets: selectedPhotos,
            endCursor: undefined,
            hasNextPage: false,
          };
        }
        const data = await MediaLibrary.getAssetsAsync({
          first: 100,
          album: album === 'Recents' ? undefined : album,
          mediaType: 'photo',
          after: pageParam,
          sortBy: 'creationTime',
        });
        const list = [] as GalleryMediaItem[];

        if (Platform.OS === 'ios') {
          const assetInfos = await Promise.all(
            data.assets.map((a) => MediaLibrary.getAssetInfoAsync(a))
          );
          for (let i = 0; i < data.assets.length; i++) {
            const a = data.assets[i];
            list.push({
              id: a.id,
              fileName: a.filename,
              uri: assetInfos[i].localUri ?? a.uri,
              height: a.height,
              width: a.width,
            });
          }
        } else {
          for (const a of data.assets) {
            list.push({
              id: a.id,
              fileName: a.filename,
              uri: a.uri,
              height: a.height,
              width: a.width,
            });
          }
        }
        return {
          assets: list,
          endCursor: data.endCursor,
          hasNextPage: data.hasNextPage,
        };
      } catch (e) {
        AnalyticsManager.logEvent({
          eventType: EventEnum.FailedToFetchAlbumItems,
          eventName: 'Failed to fetch album items',
          properties: {
            errorMessage: e.message,
            album: album,
            pageParam: pageParam,
          },
        });
        return {
          assets: [],
          endCursor: undefined,
        };
      }
    },
    staleTime: Infinity,
    cacheTime: Infinity,

    enabled: !!album,
    refetchOnWindowFocus: false,
    retry: REQUEST_RETRY_COUNT,

    /**
     * In a chatroom, the most recent messages of given size are fetched. And for older
     * messages, those are fetched separately. Going by this model, the hook API should
     * call `fetchPreviousPage`. However, `fetchNextPage` is called instead because
     * Firestore returns the message batch in descending order. And on the UI layer, the
     * messages need not be sorted in reverse fashion to display the most recent message
     * first. The list takes care of all that. So, extra work of reversing the messages
     * list is avoided.
     *
     * Since the messages are now stored in descending order, the previous batch of
     * message should come after the current batch. And since the previous messages batch
     * is coming after (and not before), it needs to be loaded via `fetchNextPage`.
     *
     * Before calling `fetchNextPage`:
     * pages -> [['sent fourth', 'sent third']]
     *
     * After calling `fetchNextPage`:
     * pages -> [['sent fourth', 'sent third'], ['sent second', 'sent first']]
     *
     * If the functions assigned to `getPreviousPageParam` and `getNextPageParam` are
     * switched, calling `fetchPreviousPage` will put the old batch before the current
     * batch which isn't the correct order. See this example:
     *
     * Before calling `fetchPreviousPage`:
     * pages -> [['sent fourth', 'sent third']]
     *
     * After calling `fetchPreviousPage`:
     * pages -> [['sent second', 'sent first'], ['sent fourth', 'sent third']]
     */
    getNextPageParam: (data) => {
      if (!data.endCursor) {
        return undefined;
      }
      return data.endCursor;
    },
    onError: () => {
      Logger.error({
        error: new Error(`Failed to fetch album items`),
      });
    },
  });

  return mediaQuery;
};

export default useAlbumMediaQuery;
