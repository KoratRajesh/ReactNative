import { colors, dimensions } from '@foundation';
import { CategoryList, Header, MemeInfo } from './components';
import { ScreenFrame } from '@components';
import { View } from 'react-native';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const CategoryTagsScreen = () => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  return (
    <ScreenFrame colors={[colors.white, colors.white]}>
      <View style={[styles.wrapper, wrapperStyles]}>
        <Header />
        <View style={styles.innerWrapper}>
          <MemeInfo imageUri="https://source.unsplash.com/random" />
          <CategoryList />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default CategoryTagsScreen;
