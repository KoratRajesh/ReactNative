import useMemeShareMutation from '@hooks/shareData/useShareMemeMutation';
import PlatformTile from './components/PlatformTile';
import {
  shareToInstagramStory,
  shareToSnapchatAndroid,
  shareToSnapchatIOS,
  shareToTwitter,
  openShareOptions,
  shareToSMS,
  shareToInstagramDirect,
  saveMediaToGallery,
  shareToWhatsapp,
  shareToFacebookStory,
} from './shareUtils';
import { PlatformProps } from './types';
import { Linking, Platform, ToastAndroid, View } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { useContext, useEffect, useState } from 'react';
import { MemeSheetContext } from './providers/ShareProvider';
import useMemeDownloadMutation from '@hooks/shareData/useDownloadMemeMutation';
import Share from 'react-native-share';
import { PlatformData, platformData } from './platformData';
// import { useAppInitQuery } from '@hooks';

const PlatformSection = ({ type, url }: PlatformProps) => {
  const { mutate } = useMemeShareMutation();
  const downloadMutation = useMemeDownloadMutation();
  const { memeId } = useContext(MemeSheetContext);
  const [platforms, setPlatforms] = useState<PlatformData>(platformData);
  const [isPlatformInfoReady, setIsPlatformInfoReady] = useState(false);
  const showAndroidToast = (text: string) => {
    if (Platform.OS === 'android') {
      ToastAndroid.showWithGravity(text, 1000, 0.4);
    }
  };
  const isAppInstalled = async (packageName: string): Promise<boolean> => {
    if (packageName.startsWith('com.')) {
      if (Platform.OS === 'android') {
        try {
          const { isInstalled } = await Share.isPackageInstalled(packageName);
          return isInstalled;
        } catch (e) {
          return false;
        }
      } else {
        const appUrlScheme = `${packageName}://`;
        try {
          await Linking.canOpenURL(appUrlScheme);
          return true;
        } catch (e) {
          return false;
        }
      }
    } else {
      return true;
    }
  };
  const shareOnPlatform = async (
    item: { id: number; name: string },
    shareFn: () => void
  ) => {
    try {
      await mutate({
        memeId,
        type: 'external',
        platformId: item.id.toString(),
        sharePlatformName: item.name,
      });
      shareFn();
    } catch (error) {
      throw new Error('Failed to share the meme');
    }
  };
  const onSelect = async (item: { id: number; name: string }) => {
    switch (item.name) {
      case 'Text':
        shareOnPlatform(item, () => shareToSMS({ type, url, contacts: [] }));
        break;
      case 'Snapchat':
        shareOnPlatform(item, () => {
          if (Platform.OS === 'android') {
            shareToSnapchatAndroid({ type, url });
          } else if (Platform.OS === 'ios') {
            shareToSnapchatIOS({ type, url });
          }
        });
        break;
      case 'Stories':
        shareOnPlatform(item, () => shareToInstagramStory({ url, type }));
        break;
      case 'Direct':
        shareOnPlatform(item, () => shareToInstagramDirect({ url, type }));
        break;
      case 'Twitter':
        shareOnPlatform(item, () => shareToTwitter({ url, type }));
        break;
      case 'WhatsApp':
        shareOnPlatform(item, () => shareToWhatsapp({ type, url }));
        break;
      case 'Facebook':
        shareOnPlatform(item, () => shareToFacebookStory({ type, url }));
        break;
      case 'Download':
        showAndroidToast('Downloading');
        downloadMutation.mutate({ memeId });
        saveMediaToGallery({ type, url }).then((shared) => {
          if (shared) {
            showAndroidToast('Meme Downloaded!');
          }
        });

        break;
      case 'Others':
        openShareOptions({ type, url });
        break;
    }
  };
  useEffect(() => {
    console.log('hello');
    if (!isPlatformInfoReady) {
      const updatedPlatforms = platforms.map(async (platform) => {
        const isInstalled = await isAppInstalled(platform.packageName);
        return { ...platform, isInstalled };
      });
      Promise.all(updatedPlatforms).then((data) => {
        setPlatforms(data);
        setIsPlatformInfoReady(true);
      });
    }
  }, [platforms, isPlatformInfoReady]);
  return (
    isPlatformInfoReady && (
      <FlatList
        horizontal
        scrollEnabled
        data={platforms}
        keyExtractor={(_, i) => i.toString()}
        showsHorizontalScrollIndicator={false}
        renderItem={({ item }) => {
          if (item.isInstalled) {
            return (
              <PlatformTile
                title={item.name}
                onPress={() => {
                  onSelect(item);
                }}
              />
            );
          } else {
            return <View />;
          }
        }}
      />
    )
  );
};

export default PlatformSection;
