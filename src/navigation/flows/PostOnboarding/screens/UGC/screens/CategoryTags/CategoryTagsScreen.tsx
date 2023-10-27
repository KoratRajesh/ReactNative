import { colors, dimensions } from '@foundation';
import { CategoryList, Header, MemeInfo } from './components';
import { ScreenFrame } from '@components';
import { View } from 'react-native';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { type Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';
import { useMemeTaggingData } from '@hooks';

const CategoryTagsScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const { data: currentMeme } = useMemeTaggingData({
    select: (data) => data.currentMeme,
  });
  const onPressNext = () => {
    navigation.navigate('SpecificSeeds', {
      imageUri: route.params.imageUri,
      mime: route.params.mime,
    });
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCCategoryScreen,
      eventName: 'Next Button',
      properties: {
        categories: currentMeme
          ? Array.from(currentMeme?.categories.values()).map((each) => each.id)
          : [],
      },
    });
  };
  return (
    <ScreenFrame colors={[colors.white, colors.white]}>
      <View style={[styles.wrapper, wrapperStyles]}>
        <Header onPressNext={onPressNext} />
        <View style={styles.innerWrapper}>
          <MemeInfo imageUri={route.params.imageUri} mime={route.params.mime} />
          <CategoryList />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default CategoryTagsScreen;
