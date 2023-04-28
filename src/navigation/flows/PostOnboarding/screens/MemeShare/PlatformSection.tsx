import useMemeShareMutation from '@hooks/shareData/useShareMemeMutation';
import PlatformTile from './components/PlatformTile';
import { PlatformData, PlatformProps } from './types';
import { ActivityIndicator, Linking, Platform, View } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { useContext, useEffect, useState } from 'react';
import { MemeSheetContext } from './providers/ShareProvider';
import useMemeDownloadMutation from '@hooks/shareData/useDownloadMemeMutation';
import Share from 'react-native-share';
import { platformData } from './platformData';
import { BottomSheetRef } from '@components';
// import { useAppInitQuery } from '@hooks';

const PlatformSection = ({ type, url }: PlatformProps) => {
  const { mutate } = useMemeShareMutation();
  const downloadMutation = useMemeDownloadMutation();
  const { memeId, bottomSheetRef, setLoading } = useContext(MemeSheetContext);
  const [platforms, setPlatforms] = useState<PlatformData>(platformData);
  const [isPlatformInfoReady, setIsPlatformInfoReady] = useState(false);

  const isAppInstalled = async (
    androidPackageName: string,
    iosPackageName: string
  ): Promise<boolean> => {
    if (androidPackageName.startsWith('com.')) {
      if (Platform.OS === 'android') {
        try {
          const { isInstalled } = await Share.isPackageInstalled(
            androidPackageName
          );
          return isInstalled;
        } catch (e) {
          return false;
        }
      } else {
        const appUrlScheme = `${iosPackageName}://`;
        try {
          const supported = await Linking.canOpenURL(appUrlScheme);
          return supported;
        } catch (e) {
          return false;
        }
      }
    } else {
      return true;
    }
  };
  const shareOnPlatform = async (item: { id: number; name: string }) => {
    try {
      if (item.id === 11) {
        downloadMutation.mutate({
          memeId,
          ref: bottomSheetRef as React.RefObject<BottomSheetRef>,
          item: { url, type, ...item },
        });
      } else {
        await mutate({
          memeId,
          type: 'external',
          platformId: item.id.toString(),
          sharePlatformName: item.name,
          ref: bottomSheetRef as React.RefObject<BottomSheetRef>,
          item: { ...item, url, type },
          setLoading,
        });
      }
    } catch (error) {
      throw new Error('Failed to share the meme');
    }
  };
  useEffect(() => {
    if (!isPlatformInfoReady) {
      const updatedPlatforms = platforms.map(async (platform) => {
        const isInstalled = await isAppInstalled(
          platform.packageName,
          platform.iosPackageName
        );
        return { ...platform, isInstalled };
      });
      Promise.all(updatedPlatforms).then((data) => {
        setPlatforms(data);
        setIsPlatformInfoReady(true);
      });
    }
  }, [platforms, isPlatformInfoReady]);
  return isPlatformInfoReady ? (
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
              title={
                item.id === 8 || item.id === 9
                  ? item.name.split('_')[1]
                  : item.name
              }
              onPress={() => {
                shareOnPlatform(item);
              }}
            />
          );
        } else {
          return <View />;
        }
      }}
    />
  ) : (
    <View>
      <ActivityIndicator />
    </View>
  );
};

export default PlatformSection;
