import { View } from 'react-native';
import { Chip, StyledText } from '@components';
import { Props } from './types';
import styles from './styles';
import { useToggleSelectableSeed } from '../../hooks';

const SelectableTags = ({ tags, type, meme }: Props) => {
  const { onPressSeed } = useToggleSelectableSeed({ tags, type });

  const renderTags = tags.seeds.map((tag) => {
    const isSelected = meme[type].has(tag.id);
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
