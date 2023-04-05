import { useAppInitQuery } from '@hooks';
import { FlashList } from '@shopify/flash-list';
import PlatformTile from './components/PlatformTile';
import { shareToInstagramStory, shareToSnapchat } from './shareUtils';
import { PlatformProps } from './types';

const PlatformSection = ({ url, type }: PlatformProps) => {
  const { data } = useAppInitQuery();

  const onSelect = (platform) => {
    switch (platform) {
      case 'instagram':
        shareToInstagramStory({ url: url, type: type });
        break;
      case 'facebook':
        break;
      case 'snapchat':
        shareToSnapchat({ url: url, type: type });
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
              console.log(item.name);
              onSelect(item.name);
            }}
          />
        );
      }}
    />
  );
};

export default PlatformSection;
