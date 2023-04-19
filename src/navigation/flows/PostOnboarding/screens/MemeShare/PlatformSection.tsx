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
} from './shareUtils';
import { PlatformProps } from './types';
import { Platform, ToastAndroid } from 'react-native';
import { FlatList } from 'react-native-gesture-handler';
import { useContext } from 'react';
import { MemeSheetContext } from './providers/ShareProvider';
import useMemeDownloadMutation from '@hooks/shareData/useDownloadMemeMutation';
// import { useAppInitQuery } from '@hooks';

const PlatformSection = ({ type, url }: PlatformProps) => {
  const { mutate } = useMemeShareMutation();
  const downloadMutation = useMemeDownloadMutation();
  const { memeId } = useContext(MemeSheetContext);

  // const { data } = useAppInitQuery();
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
      case 'Download':
        ToastAndroid.showWithGravity('Downloading', 1000, 0.4);
        downloadMutation.mutate({ memeId });
        saveMediaToGallery({ type, url }).then((shared) => {
          if (shared) {
            ToastAndroid.showWithGravity('Meme Downloaded!', 1000, 0.4);
          }
        });

        break;
      case 'Others':
        openShareOptions({ type, url });
        break;
    }
  };
  const arr = [
    { id: 1, name: 'Text' },
    { id: 3, name: 'Twitter' },
    { id: 4, name: 'Stories' },
    { id: 4, name: 'Direct' },
    { id: 5, name: 'Snapchat' },
    { id: 7, name: 'Download' },
    { id: 8, name: 'Others' },
  ];

  return (
    <FlatList
      horizontal
      scrollEnabled
      data={arr}
      keyExtractor={(_, i) => i.toString()}
      showsHorizontalScrollIndicator={false}
      renderItem={({ item }) => {
        return (
          <PlatformTile
            title={item.name}
            onPress={() => {
              onSelect(item);
            }}
          />
        );
      }}
    />
  );
};

export default PlatformSection;
