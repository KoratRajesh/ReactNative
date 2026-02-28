import { Pressable, View } from 'react-native';

import { StyledText } from '@components';

import styles from './styles';

import type { Props } from './types';
import { colors } from '@foundation';

const MenuSheetContent = ({
  onChangePromptPress,
  onRemovePress,
  onUpdateAnswerPress,
  options,
  onOptionPress,
  _colors,
}: Props) => {
  return (
    <View style={styles.wrapper}>
      <View>
        {options && options?.length > 0 ? (
          options.map((opt, index) => {
            return (
              <View key={opt}>
                <Pressable
                  style={styles.optionWrapper}
                  onPress={onOptionPress?.bind(null, index)}
                >
                  <StyledText
                    variant="b1-m"
                    style={[
                      styles.option,
                      {
                        color:
                          _colors?.[index] || colors.typography.vampireBlack,
                      },
                    ]}
                  >
                    {opt}
                  </StyledText>
                </Pressable>
                {index < options.length - 1 && <View style={styles.divider} />}
              </View>
            );
          })
        ) : (
          <>
            <Pressable
              style={styles.optionWrapper}
              onPress={onChangePromptPress}
            >
              <StyledText style={styles.option} variant="b1-m">
                Change prompt
              </StyledText>
            </Pressable>

            <View style={styles.divider} />

            <Pressable
              style={styles.optionWrapper}
              onPress={onUpdateAnswerPress}
            >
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
          </>
        )}
      </View>
    </View>
  );
};

export default MenuSheetContent;
