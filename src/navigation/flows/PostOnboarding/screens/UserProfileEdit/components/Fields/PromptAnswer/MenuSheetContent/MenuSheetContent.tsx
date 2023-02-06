import { Pressable, View } from 'react-native';

import { Stack, StyledText } from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

import { Props } from './types';

const MenuSheetContent = ({
  onChangePromptPress,
  onRemovePress,
  onUpdateAnswerPress,
}: Props) => {
  return (
    <View style={styles.wrapper}>
      <Stack gap={dimensions[2]}>
        <View style={styles.questionWrapper}>
          <StyledText style={styles.question} variant="b2-m">
            What would you like to do with your profile prompt?
          </StyledText>
        </View>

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
      </Stack>
    </View>
  );
};

export default MenuSheetContent;
