import { View, Pressable } from 'react-native';
import { StyledText } from '@components';
import { styles } from './styles';
import type { Props } from './types';
const MenuSheetContent = ({
  onPressRemovePhoto,
  onPressUpdatePhoto,
}: Props) => {
  return (
    <View>
      <Pressable style={styles.optionWrapper} onPress={onPressUpdatePhoto}>
        <StyledText style={styles.option} variant="b1-m">
          Update photo
        </StyledText>
      </Pressable>

      <View style={styles.divider} />

      {
        <Pressable style={styles.optionWrapper} onPress={onPressRemovePhoto}>
          <StyledText style={styles.deleteOption} variant="b1-m">
            Remove this photo
          </StyledText>
        </Pressable>
      }
    </View>
  );
};

export default MenuSheetContent;
