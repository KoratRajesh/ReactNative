import { Pressable } from 'react-native';

import StyledText from '../../StyledText';
import { CircularCheckbox } from '@components';
import { TickIcon } from '../../Icon';

import styles from './styles';

import type { Props } from './types';
import { colors, dimensions } from '@foundation';

const RadioChip = ({ isSelected = false, label, onChange }: Props) => {
  const changeHandler = () => {
    if (onChange) {
      onChange(!isSelected);
    }
  };

  return (
    <Pressable
      style={[styles.wrapper, isSelected ? styles.selectedWrapper : null]}
      onPress={changeHandler}
    >
      {/* TODO: Remove style after adding the typography style to DS */}
      <StyledText
        style={[styles.label, isSelected ? styles.selectedLabel : null]}
        variant="b1"
      >
        {label}
      </StyledText>
      <CircularCheckbox
        icon={<TickIcon color={colors.common.white} size={dimensions[3]} />}
        isSelected={isSelected}
      />
      {/* <View
        style={[
          styles.iconWrapper,
          isSelected ? styles.selectedIconWrapper : null,
        ]}
      >
        <TickIcon color={colors.common.white} size={dimensions[3]} />
      </View> */}
    </Pressable>
  );
};

export default RadioChip;
