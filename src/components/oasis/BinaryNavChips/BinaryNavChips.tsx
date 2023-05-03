import { useState } from 'react';
import { Pressable, View } from 'react-native';
import Show from '../Show';

import StyledText from '../StyledText';

import styles from './styles';

import type { Props } from './types';

const BinaryNavChips = <T extends string>({
  options,
  initialValue,
  onChange,
}: Props<T>) => {
  const [selectedOption, setSelectedOption] = useState(
    initialValue ?? options[0]
  );

  const changeSelectedOption = (newSelectedOption: T) => {
    setSelectedOption(newSelectedOption);
    if (onChange) {
      onChange(newSelectedOption);
    }
  };

  const renderedOptions = options.map((option) => {
    const isSelected = option === selectedOption;
    const pressHandler = () => changeSelectedOption(option);

    return (
      <Pressable
        key={option}
        style={[styles.chip, isSelected ? styles.selectedChip : null]}
        onPress={pressHandler}
      >
        <StyledText
          style={isSelected ? styles.selectedChipText : null}
          variant="b2-m"
        >
          {option}
        </StyledText>
        <Show when={!isSelected}>
          <View style={styles.unselectedChipDot} />
        </Show>
      </Pressable>
    );
  });

  return (
    <View>
      <View style={styles.background} />
      <View style={styles.innerWrapper}>{renderedOptions}</View>
    </View>
  );
};

export default BinaryNavChips;
