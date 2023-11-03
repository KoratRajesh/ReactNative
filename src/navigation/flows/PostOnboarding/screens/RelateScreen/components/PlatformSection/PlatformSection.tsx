import { View } from 'react-native';
import styles from './styles';
import { PlatformList } from '../../../Home/screens/MemeSwipe/components/MemeShareSheet/components/PlatformSection/types';
import { useEffect, useState } from 'react';
import {
  SHAREABLE_PLATFORM_LIST,
  useDownloadMemeMutation,
  useShareMemeMutation,
} from '@hooks';
import { checkIsAppInstalled } from '../../../Home/screens/MemeSwipe/components/MemeShareSheet/utils';
import { PlatformTile } from '../../../Home/screens/MemeSwipe/components/MemeShareSheet/components';
import { ScrollView } from 'react-native-gesture-handler';
import Toast from 'react-native-toast-message';
import { Props } from './types';

const PlatformSection = ({ memeInfo }: Props) => {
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
    list: [],
    isInitialized: false,
  });

  const onPlatformPress = async (item) => {
    /**
     * id for "download" is 11. Wherever possible, number comparision should be
     * preferred over string comparision. The data is in platformList.ts for now
     * but later on it has to be fetched from backend.
     */
    if (item.name === 'Download') {
      downloadMutation.mutate({
        contentType: memeInfo.contentType,
        contentUrl: memeInfo.uri,
        memeId: memeInfo.id,
      });
    } else {
      shareMutation.mutate({
        contentType: memeInfo.contentType,
        contentUrl: memeInfo.uri,
        memeId: memeInfo.id,
        type: 'external',
        platformId: item.id,
        platformName: item.name,
      });
    }
  };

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
    <View style={styles.wrapper}>
      <ScrollView
        horizontal
        scrollEnabled
        bounces={false}
        contentContainerStyle={{ marginRight: 12 }}
        showsHorizontalScrollIndicator={false}
      >
        {installedPlatformsData.list
          .slice(0, installedPlatformsData.list.length - 1)
          .map((item) => {
            const nameFragments = item.name.split('_');
            return (
              <PlatformTile
                key={item.id}
                title={nameFragments[1] ?? nameFragments[0]}
                onPress={() => onPlatformPress(item)}
              />
            );
          })}
      </ScrollView>
    </View>
  );
};

export default PlatformSection;
