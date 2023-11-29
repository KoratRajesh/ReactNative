import { View, Pressable } from 'react-native';
import { StyledText } from '@components';
import styles from './styles';
import { Props } from './types';

export const titleMap = {
  Religion: 'Update religious beliefs',
  Drinking: 'Update this section',
  Smoke: 'Update this section',
  Height: 'Update your height',
  Hometown: 'Update hometown',
  Languages: 'Change languages',
  DatingIntention: 'Update dating intention',
};
const SectionUpdateSheet = ({ updateCTA, removeCTA, field }: Props) => {
  return (
    <View style={styles.menu}>
      <Pressable style={styles.menuOption} onPress={updateCTA}>
        <StyledText style={styles.optionText} variant="b1-m">
          {titleMap[field] ?? ''}
        </StyledText>
      </Pressable>

      <View style={styles.divider} />

      <Pressable style={styles.menuOption} onPress={removeCTA}>
        <StyledText style={styles.deleteOptionText} variant="b1-m">
          Remove this section
        </StyledText>
      </Pressable>
    </View>
  );
};

export default SectionUpdateSheet;
