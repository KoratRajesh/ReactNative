import { Pressable, View } from 'react-native';

import { StyledText } from '@components';

import styles from './styles';

import type { Props } from './types';

const MenuSheetContent = ({
  onChangePromptPress,
  onRemovePress,
  onUpdateAnswerPress,
}: Props) => {
  return (
    <View style={styles.wrapper}>
      {/* <View style={styles.questionWrapper}>
        <StyledText style={styles.question} variant="b2-m">
          What would you like to do with your profile prompt?
        </StyledText>
      </View> */}

      <View>
        <Pressable style={styles.optionWrapper} onPress={onChangePromptPress}>
          <StyledText style={styles.option} variant="b1-m">
            Change prompt
          </StyledText>
        </Pressable>

        <View style={styles.divider} />

        <Pressable style={styles.optionWrapper} onPress={onUpdateAnswerPress}>
          <StyledText style={styles.option} variant="b1-m">
            Update answer
          </StyledText>
        </Pressable>

        <View style={styles.divider} />

        <Pressable style={styles.optionWrapper} onPress={onRemovePress}>
          <StyledText style={styles.deleteOption} variant="b1-m">
            Remove this section
          </StyledText>
        </Pressable>
      </View>
    </View>
  );
};

export default MenuSheetContent;
