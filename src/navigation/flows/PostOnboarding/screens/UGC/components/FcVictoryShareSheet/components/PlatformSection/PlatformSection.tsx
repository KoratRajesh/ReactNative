import { ActivityIndicator, View } from 'react-native';
// import { AnalyticsManager, EventEnum } from '@managers';
import type { PlatformList, Props } from './types';
import { SHAREABLE_PLATFORM_LIST, useShareInsightMutation } from '@hooks';
import { Show, StyledText } from '@components';
import { useEffect, useState } from 'react';

import { FlatList } from 'react-native-gesture-handler';
import PlatformTile from './PlatformTile';
import Toast from 'react-native-toast-message';
import { checkIsAppInstalled } from '../../utils';
import styles from './styles';

const PlatformSection = ({
  insightId,
  contentUrl,
  onPlatformPress,
  onCopyPress,
}: Props) => {
  const onSuccess = () => {
    Toast.hide();
    Toast.show({
      type: 'successToast',
      text1: 'Victory card downloaded!',
      text2: 'You can access it in gallery',
    });
  };
  const shareMutation = useShareInsightMutation({
    onMutate(variables) {
      if (variables.type === 'download') {
        Toast.show({
          type: 'customToast',
          text1: 'Victory card downloading...',

          props: {
            imageSource: require('@images/common/bell.webp'),
          },
        });
      }
    },
    onSuccess(data, variables) {
      if (variables.type === 'download') {
        onSuccess();
      }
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
  }, []);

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
              onPlatformPress();
              /**
               * id for "download" is 11. Wherever possible, number comparision should be
               * preferred over string comparision. The data is in platformList.ts for now
               * but later on it has to be fetched from backend.
               */
              if (item.name === 'Copy') {
                //Event
                onCopyPress();
              } else if (item.name === 'Download') {
                // AnalyticsManager.logEvent({
                //   eventType: EventEnum.MemeInsightCard,
                //   eventName: 'Download insight',
                //   properties: {
                //     postId: insightId,

                //     shareUrl: contentUrl,
                //     platformName: item.name,
                //   },
                // });
                await shareMutation.mutateAsync({
                  type: 'download',
                  insightId: insightId,
                  shareUrl: contentUrl,
                  platformId: null,
                });
                return;
              } else {
                // AnalyticsManager.logEvent({
                //   eventType: EventEnum.MemeInsightCard,
                //   eventName: 'External Share',
                //   properties: {
                //     postId: insightId,
                //     shareUrl: contentUrl,
                //     platformName: item.name,
                //   },
                // });
              }
              await shareMutation.mutateAsync({
                platformId: item.id,
                insightId: insightId,
                shareUrl: contentUrl,
                type: 'external',
                platformName: item.name,
              });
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
