import { View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import {
  MemeTaggingData,
  TagMemeItemData,
  useFetchAllUgcTags,
  useMemeTaggingData,
} from '@hooks';
import { Chip, CrossIcon, PlusIcon, Show, StyledText } from '@components';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';

import styles from './styles';
import { MemeTaggingNavigationProp } from '../../types';
import { getSelectedSeeds } from '../../../../utils';
import { useCallback } from 'react';

const CategoryTags = () => {
  const { data: categoriesData } = useFetchAllUgcTags({
    select: (data) => data.categories,
  });

  const queryClient = useQueryClient();

  const selectedGroups = categoriesData
    ? getSelectedSeeds(categoriesData.seeds)
    : [];
  console.log(selectedGroups);

  const { data } = useMemeTaggingData({
    select: (data) => data,
  });

  const navigation = useNavigation<MemeTaggingNavigationProp>();

  const onPressAddTag = () => {
    navigation.navigate('CategoryTags', {
      imageUri: data?.currentMeme.local.path ?? '',
    });
  };

  const removeTag = useCallback(
    (tag) => {
      if (!data) return;
      const mapCopy = new Map(data.currentMeme.categories);
      mapCopy.delete(tag.id);
      const updatedCurrentMeme: TagMemeItemData = {
        ...data.currentMeme,
        categories: mapCopy,
      };
      queryClient.setQueryData<MemeTaggingData>(
        QueryKeyGenerator.MemeTaggingData(),
        (previousData: MemeTaggingData) => {
          return {
            ...previousData,
            currentMeme: updatedCurrentMeme,
            ugcMemes: previousData.ugcMemes.set(
              updatedCurrentMeme.identifier,
              updatedCurrentMeme
            ),
          };
        }
      );
    },
    [data, queryClient]
  );

  const renderTags = selectedGroups.map((tag) => (
    <View key={tag.id} style={{ gap: 12 }}>
      <Chip
        isSelected
        icon={<CrossIcon />}
        label={tag.name}
        onIconPress={() => removeTag(tag)}
      />
    </View>
  ));

  return (
    <View style={styles.wrapper}>
      <View style={{ gap: 4 }}>
        <StyledText>{categoriesData?.header}</StyledText>
        <StyledText variant="b2-m">{categoriesData?.subHeader}</StyledText>
      </View>
      <View style={styles.chipWrapper}>
        {renderTags}
        <View style={styles.addChip}>
          <Show when={data ? data.currentMeme.categories.size < 3 : false}>
            <Chip
              isSelected
              colorScheme="steelBlue"
              icon={<PlusIcon />}
              label="Add tag"
              onPress={onPressAddTag}
            />
          </Show>
        </View>
      </View>
    </View>
  );
};

export default CategoryTags;
