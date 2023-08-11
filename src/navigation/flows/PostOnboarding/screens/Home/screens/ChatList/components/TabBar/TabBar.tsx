import { useState } from 'react';
import { Pressable, View } from 'react-native';

import { Show, StyledText } from '@components';

import styles from './styles';

import type { Props } from './types';
import { colors } from '@foundation';

const TabBar = <T extends string>({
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
      <Pressable key={option} style={styles.chip} onPress={pressHandler}>
        <StyledText
          style={isSelected ? styles.selectedChipText : { color: colors.onyx }}
          variant={isSelected ? 'b2-b' : 'b2-m'}
        >
          {option}
        </StyledText>

        <Show when={isSelected}>
          <View style={styles.selectedChipBar} />
        </Show>
      </Pressable>
    );
  });

  return <View style={styles.wrapper}>{renderedOptions}</View>;
};

export default TabBar;
