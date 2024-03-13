import { View } from 'react-native';
//
import { Chip, StyledText } from '@components';
import { useMemeTaggingData } from '@hooks';
import { Props } from './types';
import styles from './styles';
import { useToggleSelectableSeed } from '../../hooks';

const SelectableTags = ({ tags, type }: Props) => {
  const { data } = useMemeTaggingData();

  const { onPressSeed } = useToggleSelectableSeed({ tags, type });

  const renderTags = tags.seeds.map((tag) => {
    const isSelected = data?.currentMeme[type].has(tag.id);
    return (
      <View key={tag.id}>
        <Chip
          isSelected={isSelected ?? false}
          label={tag.name}
          onPress={() => onPressSeed(tag)}
        />
      </View>
    );
  });

  return (
    <View style={styles.wrapper}>
      <StyledText variant="h4">{tags.header}</StyledText>
      <View style={styles.tagsWrapper}>{renderTags}</View>
    </View>
  );
};

export default SelectableTags;
