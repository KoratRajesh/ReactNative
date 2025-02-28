import { dimensions, gradients } from '@foundation';
import { CategoryList, Header, MemeInfo } from './components';
import { ScreenFrame } from '@components';
import { View } from 'react-native';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { type Props } from './types';

const CategoryTagsScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const onPressDone = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
    // navigation.navigate('SpecificSeeds', {
    //   imageUri: route.params.imageUri,
    //   mime: route.params.mime,
    // });
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.UGCCategoryScreen,
    //   eventName: 'Next Button',
    //   properties: {
    //     categories: currentMeme
    //       ? Array.from(currentMeme?.categories.values()).map((each) => each.id)
    //       : [],
    //   },
    // });
  };
  return (
    <ScreenFrame colors={gradients.primaryWhite}>
      <View style={[styles.wrapper, wrapperStyles]}>
        <Header onPressDone={onPressDone} />
        <View style={styles.innerWrapper}>
          <MemeInfo imageUri={route.params.imageUri} mime={route.params.mime} />
          <CategoryList />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default CategoryTagsScreen;
