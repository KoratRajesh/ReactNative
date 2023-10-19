import { ScreenFrame } from '@components';
import { colors, dimensions } from '@foundation';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CategorySection, Header } from './components';
import { Props } from './types';
import styles from './styles';
import { MemeInfo } from './components';
import { ScrollView } from 'react-native-gesture-handler';
import { useContext } from 'react';
import { UgcTagContext } from '../../providers';

const SpecificSeedsScreen = ({ navigation }: Props) => {
  const selectedCategories = useContext(UgcTagContext);

  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const onPressNext = () => {
    navigation.navigate('SpecificSeeds');
  };
  return (
    <ScreenFrame colors={[colors.white, colors.white]}>
      <View style={[styles.wrapper, wrapperStyles]}>
        <Header onPressNext={onPressNext} />
        <ScrollView
          contentContainerStyle={{ marginTop: 8, gap: 28, paddingBottom: 32 }}
          showsVerticalScrollIndicator={false}
        >
          <MemeInfo imageUri="https://source.unsplash.com/random" />
          <View style={{ gap: 24 }}>
            {selectedCategories
              ? Array.from(selectedCategories.categories).map((category) => (
                  <CategorySection
                    key={category[1].id}
                    category={category[1]}
                  />
                ))
              : null}
          </View>
        </ScrollView>
      </View>
    </ScreenFrame>
  );
};
export default SpecificSeedsScreen;
