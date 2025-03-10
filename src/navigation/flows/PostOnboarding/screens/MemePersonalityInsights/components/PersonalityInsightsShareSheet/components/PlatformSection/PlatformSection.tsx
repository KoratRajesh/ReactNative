import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';

import PlatformTile from './PlatformTile';
import { Show, StyledText } from '@components';

import {
  SHAREABLE_PLATFORM_LIST,
  useDownloadMemeMutation,
  useShareMemeMutation,
} from '@hooks';

import { checkIsAppInstalled } from '../../utils';

import styles from './styles';

import type { PlatformList, Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import Toast from 'react-native-toast-message';

const PlatformSection = ({
  contentId,
  contentType,
  contentUrl,
  onPlatformPress,
  onCopyPress,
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
      installedPlatformList.push({
        id: null,
        iosPackageName: null,
        packageName: null,
        name: 'Copy',
      });
      for (const platform of SHAREABLE_PLATFORM_LIST) {
        const isInstalled = await checkIsAppInstalled(platform);
        if (isInstalled) {
          installedPlatformList.push(platform);
        }
      }

      setInstalledPlatformsData((data) => {
        // installedPlatformList.push(...data.list);
        installedPlatformList.splice(
          installedPlatformList.length - 1,
          0,
          ...data.list
        );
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
      <View style={styles.headerWrapper}>
        <View style={styles.headerTitle}>
          <StyledText variant="h4">Share to</StyledText>
        </View>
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
              if (item.name === 'Copy') {
                //Event
                onCopyPress();
              } else if (item.name === 'Download') {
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
      </View>
    </Show>
  );
};

export default PlatformSection;
