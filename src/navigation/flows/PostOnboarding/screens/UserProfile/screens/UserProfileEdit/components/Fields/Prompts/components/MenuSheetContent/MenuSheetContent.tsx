import { Pressable, View } from 'react-native';
import { StyledText } from '@components';
import styles from './styles';
import type { Props } from './types';

const MenuSheetContent = ({
  onChangePromptPress,
  onUpdateAnswerPress,
  onRemovePress,
}: Props) => {
  return (
    <View style={styles.wrapper}>
      <View>
        <Pressable style={styles.optionWrapper} onPress={onUpdateAnswerPress}>
          <StyledText style={styles.option} variant="b1-m">
            Edit answer
          </StyledText>
        </Pressable>

        <View style={styles.divider} />

        <Pressable style={styles.optionWrapper} onPress={onChangePromptPress}>
          <StyledText style={styles.option} variant="b1-m">
            Change prompt
          </StyledText>
        </Pressable>
        <View style={styles.divider} />
        <Pressable style={styles.optionWrapper} onPress={onRemovePress}>
          <StyledText style={styles.deleteOptionText} variant="b1-m">
            Remove this section
          </StyledText>
        </Pressable>
      </View>
    </View>
  );
};

export default MenuSheetContent;
