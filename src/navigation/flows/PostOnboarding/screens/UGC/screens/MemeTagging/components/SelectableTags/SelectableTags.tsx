import { View } from 'react-native';
import { Chip, StyledText } from '@components';
import { useMemeTaggingData } from '@hooks';
import { Props } from './types';
import styles from './styles';
import { useToggleSelectableSeed } from '../../hooks';

const SelectableTags = ({ header, tags, type }: Props) => {
  const { data } = useMemeTaggingData();

  const { onPressSeed } = useToggleSelectableSeed({ tags, type });

  const renderTags = tags.seeds.map((tag) => {
    const isSelected = data?.currentMeme[type].has(tag.tagId);
    return (
      <View key={tag.tagId}>
        <Chip
          isSelected={isSelected ?? false}
          label={tag.tagTitle}
          onPress={() => onPressSeed(tag)}
        />
      </View>
    );
  });

  return (
    <View style={styles.wrapper}>
      <StyledText variant="h4">{header}</StyledText>
      <View style={styles.tagsWrapper}>{renderTags}</View>
    </View>
  );
};

export default SelectableTags;
