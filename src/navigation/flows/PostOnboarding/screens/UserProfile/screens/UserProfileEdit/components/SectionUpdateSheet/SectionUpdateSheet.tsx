import { View, Pressable } from 'react-native';
import { StyledText } from '@components';
import styles from './styles';
import { Props } from './types';

export const titleMap = {
  Religion: 'Edit religious beliefs',
  Drinking: 'Edit this section',
  Smoke: 'Edit this section',
  Height: 'Edit your height',
  Hometown: 'Update hometown',
  Languages: 'Change languages',
  personality: 'Rearrange',
  ZodiacSign: 'Edit zodiac sign',
};
const SectionUpdateSheet = ({
  updateCTA,
  removeCTA,
  field,
  removeTitle,
}: Props) => {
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
          {removeTitle ?? `Remove this section`}
        </StyledText>
      </Pressable>
    </View>
  );
};

export default SectionUpdateSheet;
