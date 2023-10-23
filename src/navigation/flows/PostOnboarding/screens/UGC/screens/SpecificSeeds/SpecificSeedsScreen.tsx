import { useContext, useRef } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ScrollView } from 'react-native-gesture-handler';
import { StackActions } from '@react-navigation/native';

import { BottomSheetProvider, ScreenFrame } from '@components';
import { colors, dimensions } from '@foundation';
import { MemeTaggingData, useMemeTaggingData } from '@hooks';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';

import { UgcTagContext } from '../../providers';

import { CategorySection, Header, MemeInfo } from './components';
import { Props } from './types';
import styles from './styles';

const SpecificSeedsScreen = ({ navigation, route }: Props) => {
  const selectedCategories = useContext(UgcTagContext);
  const queryClient = useQueryClient();
  const { data: currentMeme } = useMemeTaggingData({
    select: (data) => data.currentMeme,
  });
  const onSaveRef = useRef<boolean>(false);

  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const onPressSave = () => {
    if (currentMeme) {
      onSaveRef.current = true;
      const categoriesCopy = new Map(currentMeme.categories);
      const updatedMeme = {
        ...currentMeme,
        categories: categoriesCopy,
      };
      selectedCategories?.categories.forEach((category) => {
        categoriesCopy.set(category.id, category);
      });
      queryClient.setQueryData<MemeTaggingData>(
        QueryKeyGenerator.MemeTaggingData(),
        (previousData: MemeTaggingData) => {
          return {
            ...previousData,
            currentMeme: updatedMeme,
            ugcMemes: previousData.ugcMemes.set(
              updatedMeme.identifier,
              updatedMeme
            ),
          };
        }
      );
      navigation.dispatch(StackActions.pop(2));
    }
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
