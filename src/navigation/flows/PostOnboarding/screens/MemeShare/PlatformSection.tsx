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
// import { useAppInitQuery } from '@hooks';

const PlatformSection = ({ type, url }: PlatformProps) => {
  // const { data } = useAppInitQuery();
  const onSelect = (platform) => {
    console.log({ platform });
    switch (platform) {
      case 'Text':
        shareToSMS({ type, url, contacts: [] });
        break;
      case 'Snapchat':
        if (Platform.OS === 'android') {
          shareToSnapchatAndroid({ type, url });
        } else if (Platform.OS === 'ios') {
          shareToSnapchatIOS({ type, url });
        }
        break;
      case 'Stories':
        shareToInstagramStory({ type, url });
        break;
      case 'Direct':
        shareToInstagramDirect({ type, url });
        break;
      case 'Twitter':
        shareToTwitter({ type, url });
        break;
      case 'Download':
        ToastAndroid.showWithGravity('Downloading', 1000, 0.4);
        saveMediaToGallery({ type, url }).then((shared) => {
          if (shared) {
            ToastAndroid.showWithGravity('Meme Downloaded!', 1000, 0.4);
          }
        });

        break;
      case 'More':
        openShareOptions({ type, url });
        break;
    }
  };
  const arr = [
    { id: 1, name: 'Text' },
    { id: 2, name: 'Snapchat' },
    { id: 3, name: 'Stories' },
    { id: 4, name: 'Direct' },
    { id: 5, name: 'Twitter' },
    { id: 7, name: 'Download' },
    { id: 8, name: 'More' },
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
              onSelect(item.name);
            }}
          />
        );
      }}
    />
  );
};

export default PlatformSection;
