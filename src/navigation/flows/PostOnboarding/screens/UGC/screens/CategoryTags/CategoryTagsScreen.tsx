import { dimensions, gradients } from '@foundation';
import { CategoryList, Header, MemeInfo } from './components';
import { ScreenFrame } from '@components';
import { View } from 'react-native';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { type Props } from './types';
import { MemeTaggingData, TagMemeItemData, useMemeTaggingData } from '@hooks';
import { useState } from 'react';
import { queryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';

const CategoryTagsScreen = ({ navigation, route }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const { data: taggingData } = useMemeTaggingData();
  const [selectedCategories, setSelectedCategories] = useState(
    new Map(taggingData?.currentMeme.categories)
  );

  const onPressDone = () => {
    if (!taggingData) return;

    const updatedCurrentMeme: TagMemeItemData = {
      ...taggingData.currentMeme,
      categories: selectedCategories,
    };

    queryClient.setQueryData<MemeTaggingData>(
      QueryKeyGenerator.MemeTaggingData(),
      (previousData: MemeTaggingData) => ({
        ...previousData,
        currentMeme: updatedCurrentMeme,
        ugcMemes: previousData.ugcMemes.set(
          taggingData.currentMeme.identifier,
          updatedCurrentMeme
        ),
      })
    );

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
        <Header
          selectedCategoriesCount={selectedCategories.size}
          onPressDone={onPressDone}
        />
        <View style={styles.innerWrapper}>
          <MemeInfo imageUri={route.params.imageUri} mime={route.params.mime} />
          <CategoryList
            selectedCategories={selectedCategories}
            setSelectedCategories={setSelectedCategories}
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default CategoryTagsScreen;
