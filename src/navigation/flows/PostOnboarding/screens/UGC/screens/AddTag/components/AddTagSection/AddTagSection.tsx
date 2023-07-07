import { View } from 'react-native';
import { Chip, PlusIcon, StyledText } from '@components';
import { styles } from './styles';

const AddTagSection = () => {
  return (
    <View style={styles.addTagSection}>
      <StyledText variant="h4">What is this meme about?</StyledText>
      <StyledText style={styles.addTagMetaText} variant="b2-m">
        Add upto 3 tags
      </StyledText>
      <View style={styles.chipWrapper}>
        <Chip
          isSelected
          colorScheme="steelBlue"
          icon={<PlusIcon />}
          label="Add tag"
          onPress={() => console.log('sadsadas')}
        />
      </View>
    </View>
  );
};

export default AddTagSection;
