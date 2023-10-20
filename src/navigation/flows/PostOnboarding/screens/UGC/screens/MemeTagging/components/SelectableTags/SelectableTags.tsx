import { View } from 'react-native';
import { Props } from './types';
import { Chip, StyledText } from '@components';
import styles from './styles';

const SelectableTags = ({ tags }: Props) => {
  const renderTags = tags.seeds.map((tag) => (
    <View key={tag.id}>
      <Chip
        isSelected={false}
        label={tag.name}
        onIconPress={() => console.log(tag)}
      />
    </View>
  ));

  return (
    <View style={styles.wrapper}>
      <StyledText variant="h4">{tags.header}</StyledText>
      <View style={styles.tagsWrapper}>{renderTags}</View>
    </View>
  );
};

export default SelectableTags;
