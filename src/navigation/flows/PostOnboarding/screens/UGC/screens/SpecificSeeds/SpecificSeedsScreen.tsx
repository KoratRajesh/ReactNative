import { BottomSheetProvider, ScreenFrame } from '@components';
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
import { StackActions } from '@react-navigation/native';

const SpecificSeedsScreen = ({ navigation, route }: Props) => {
  const selectedCategories = useContext(UgcTagContext);

  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const onPressSave = () => {
    navigation.dispatch(StackActions.pop(2));
  };
  return (
    <BottomSheetProvider>
      <ScreenFrame colors={[colors.white, colors.white]}>
        <View style={[styles.wrapper, wrapperStyles]}>
          <Header onPressSave={onPressSave} />
          <ScrollView
            contentContainerStyle={{ marginTop: 8, gap: 28, paddingBottom: 32 }}
            showsVerticalScrollIndicator={false}
          >
            <MemeInfo imageUri={route.params.imageUri} />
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
    </BottomSheetProvider>
  );
};
export default SpecificSeedsScreen;
