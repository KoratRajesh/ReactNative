import { useEffect, useState } from 'react';
import { ActivityIndicator } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';

import PlatformTile from './PlatformTile';
import { Show } from '@components';

import { useToast } from '@providers';
import {
  SHAREABLE_PLATFORM_LIST,
  useDownloadMemeMutation,
  useShareMemeMutation,
} from '@hooks';

import { checkIsAppInstalled } from '../../utils';

import styles from './styles';

import type { PlatformList, Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';

const PlatformSection = ({
  contentId,
  contentType,
  contentUrl,
  onPlatformPress,
  screen,
}: Props) => {
  const shareMutation = useShareMemeMutation();

  const showToast = useToast();
  const downloadMutation = useDownloadMemeMutation({
    onMutate: () => showToast({ label: 'Downloading', type: 'notification' }),
    onSuccess: () => showToast({ label: 'Meme downloaded', type: 'success' }),
    onError: () =>
      showToast({ label: 'Failed to download meme', type: 'warning' }),
  });

  const [installedPlatformsData, setInstalledPlatformsData] = useState<{
    list: PlatformList;
    isInitialized: boolean;
  }>({
    list: [
      {
        id: null,
        iosPackageName: null,
        packageName: null,
        name: 'Download',
      },
    ],
    isInitialized: false,
  });
  useEffect(() => {
    const checkAllPlatforms = async () => {
      const installedPlatformList: PlatformList = [];

      for (const platform of SHAREABLE_PLATFORM_LIST) {
        const isInstalled = await checkIsAppInstalled(
          platform,
          contentType === 'video'
        );
        if (isInstalled) {
          installedPlatformList.push(platform);
        }
      }

      setInstalledPlatformsData((data) => {
        installedPlatformList.push(...data.list);

        return {
          isInitialized: true,
          list: installedPlatformList,
        };
      });
    };

    checkAllPlatforms();
  }, [contentType]);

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
