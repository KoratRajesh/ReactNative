import { useAppInitQuery } from '@hooks';
import { FlashList } from '@shopify/flash-list';
import PlatformTile from './components/PlatformTile';
import {
  shareToInstagramStory,
  shareToFacebookStory,
  shareToSnapchatAndroid,
  shareToSnapchatIOS,
  shareToTwitter,
  shareToWhatsapp,
} from './shareUtils';
import { PlatformProps } from './types';
import { Platform } from 'react-native';

const PlatformSection = ({ url, type }: PlatformProps) => {
  const { data } = useAppInitQuery();

  const onSelect = (platform) => {
    switch (platform) {
      case 'Instagram':
        shareToInstagramStory({ url, type });
        break;
      case 'Facebook':
        shareToFacebookStory({ url, type });
        break;
      case 'Snapchat':
        if (Platform.OS === 'android') {
          shareToSnapchatAndroid({ url, type });
        } else if (Platform.OS === 'ios') {
          shareToSnapchatIOS({ url, type });
        }
        break;
      case 'Twitter':
        shareToTwitter({ url, type });
        break;
      case 'WhatsApp':
        shareToWhatsapp({ url, type });
        break;
    }
  };

  return (
    <FlashList
      horizontal
      data={data?.sharePlatforms}
      estimatedItemSize={80}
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
