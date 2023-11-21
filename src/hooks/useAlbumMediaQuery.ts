import { useInfiniteQuery } from '@tanstack/react-query';
import Constants from 'expo-constants';
// import ImageResizer from '@bam.tech/react-native-image-resizer';

import { Logger, QueryKeyGenerator } from '@utils';
import * as MediaLibrary from 'expo-media-library';
import { Platform } from 'react-native';

// import FastImage from 'react-native-fast-image';
// import { Dimensions } from 'react-native';
const REQUEST_RETRY_COUNT: number =
  Constants.expoConfig?.extra?.requestRetryCount;

export type GalleryMediaItem = {
  uri: string;
  id: string;
  fileName: string;
  height: number;
  width: number;
};

// const height = Dimensions.get('screen').width / 4;

const useAlbumMediaQuery = ({ album }: { album: string }) => {
  const mediaQuery = useInfiniteQuery({
    queryKey: QueryKeyGenerator.AlbumMedia(album),
    queryFn: async ({ pageParam }) => {
      const data = await MediaLibrary.getAssetsAsync({
        first: 20,
        album: album === 'Recents' ? undefined : album,
        mediaType: 'photo',
        after: pageParam,
        sortBy: 'creationTime',
      });
      const list = [] as GalleryMediaItem[];
      for (const a of data.assets) {
        let asset = {
          id: a.id,
          fileName: a.filename,
          uri: a.uri,
          height: a.height,
          width: a.width,
        };
        if (Platform.OS === 'ios') {
          const hash = a.uri.replace('ph://', '').split('/')[0];
          const ext = 'jpg';
          const changedUri = `assets-library://asset/asset.${ext}?id=${hash}&ext=${ext}`;
          asset = {
            ...asset,
            uri: changedUri,
          };
        }
        // if (Platform.OS === 'ios') {
        //   const info = await MediaLibrary.getAssetInfoAsync(a);
        //   asset = {
        //     ...asset,
        //     uri: info.localUri ?? '',
        //   };
        // }
        // const resizedUri = await ImageResizer.createResizedImage(
        //   info.localUri ?? a.uri,
        //   400,
        //   400,
        //   'JPEG',
        //   100,
        //   undefined,
        //   undefined,
        //   false,
        //   {
        //     mode: 'contain',
        //     onlyScaleDown: false,
        //   }
        // );
        // console.log(resizedUri.uri);

        list.push(asset);
      }

      return {
        assets: list,
        endCursor: data.endCursor,
      };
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
    onError: (error) => {
      Logger.error({
        error: new Error(`Failed to fetch album items`, { cause: error }),
      });
    },
  });

  return mediaQuery;
};

export default useAlbumMediaQuery;
