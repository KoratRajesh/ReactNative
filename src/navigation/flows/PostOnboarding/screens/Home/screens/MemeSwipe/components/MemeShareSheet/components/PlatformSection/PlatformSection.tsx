import { AnalyticsManager, EventEnum } from '@managers';
import type { PlatformList, Props } from './types';
import {
  SHAREABLE_PLATFORM_LIST,
  useDownloadMemeMutation,
  useShareMemeMutation,
} from '@hooks';
import { useEffect, useState } from 'react';

import { ActivityIndicator } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import PlatformTile from './PlatformTile';
import { Show } from '@components';
import Toast from 'react-native-toast-message';
import { checkIsAppInstalled } from '@utils';
import styles from './styles';

let INITIALISED_PLATFORM_LIST = false;
let CACHED_PLATFORM_LIST: PlatformList | null = null;

const PlatformSection = ({
  contentId,
  contentType,
  contentUrl,
  onPlatformPress,
  screen,
  flow,
}: Props) => {
  const shareMutation = useShareMemeMutation();
  const onSuccess = () => {
    Toast.hide();
    Toast.show({
      type: 'successToast',
      text1: 'Meme downloaded!',
      text2: 'You can access it in gallery',
    });
  };
  const downloadMutation = useDownloadMemeMutation({
    onMutate: () => {
      Toast.show({
        type: 'customToast',
        text1: 'Meme downloading...',

        props: {
          imageSource: require('@images/common/bell.webp'),
        },
      });
    },
    onSuccess: () => {
      onSuccess();
    },
    onError: () => {
      Toast.hide();
      Toast.show({
        type: 'warningToast',
        text1: 'Download failed! Please try again later!',
      });
    },
  });

  const defaultList: PlatformList = [
    {
      id: null,
      iosPackageName: null,
      packageName: null,
      name: 'Download',
    },
  ];
  const [installedPlatformsData, setInstalledPlatformsData] = useState<{
    list: PlatformList;
    isInitialized: boolean;
  }>(
    CACHED_PLATFORM_LIST
      ? { list: CACHED_PLATFORM_LIST, isInitialized: true }
      : { list: defaultList, isInitialized: false }
  );
  useEffect(() => {
    const checkAllPlatforms = async () => {
      const installedPlatformList: PlatformList = [];

      for (const platform of SHAREABLE_PLATFORM_LIST) {
        const isInstalled = await checkIsAppInstalled(platform);
        if (isInstalled) {
          installedPlatformList.push(platform);
        }
      }

      setInstalledPlatformsData((data) => {
        const list = [
          ...installedPlatformList.slice(0, -1),
          ...data.list,
          installedPlatformList[installedPlatformList.length - 1],
        ];
        CACHED_PLATFORM_LIST = list;
        return {
          isInitialized: true,
          list,
        };
      });
    };
    if (!INITIALISED_PLATFORM_LIST) {
      checkAllPlatforms();
      INITIALISED_PLATFORM_LIST = true;
    }
  }, [contentType, installedPlatformsData.isInitialized]);

  return (
    <Show
      fallback={<ActivityIndicator />}
      when={installedPlatformsData.isInitialized}
    >
      <FlatList
        horizontal
        scrollEnabled
        contentContainerStyle={styles.wrapper}
        data={installedPlatformsData.list}
        keyExtractor={(_, i) => i.toString()}
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => {
          const nameFragments = item.name.split('_');
          const pressHandler = async () => {
            /**
             * id for "download" is 11. Wherever possible, number comparision should be
             * preferred over string comparision. The data is in platformList.ts for now
             * but later on it has to be fetched from backend.
             */
            if (item.name === 'Download') {
              AnalyticsManager.logEvent({
                eventType: EventEnum.ShareBottomSheet,
                eventName: 'Download meme',
                properties: {
                  postId: contentId,
                  screen,
                  shareUrl: contentUrl,
                  platformName: item.name,
                },
              });
              downloadMutation.mutate({
                contentType,
                contentUrl,
                memeId: contentId,
                flow,
              });
            } else {
              AnalyticsManager.logEvent({
                eventType: EventEnum.ShareBottomSheet,
                eventName: 'External Share',
                properties: {
                  postId: contentId,
                  screen,
                  shareUrl: contentUrl,
                  platformName: item.name,
                },
              });
              shareMutation.mutate({
                contentType,
                contentUrl,
                memeId: contentId,
                type: 'external',
                platformId: item.id,
                platformName: item.name,
                flow,
              });
            }

            onPlatformPress();
          };

          return (
            <PlatformTile
              title={nameFragments[1] ?? nameFragments[0]}
              onPress={pressHandler}
            />
          );
        }}
      />
    </Show>
  );
};

export default PlatformSection;
