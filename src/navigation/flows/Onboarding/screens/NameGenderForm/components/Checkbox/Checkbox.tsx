import { Pressable } from 'react-native';

import { Show } from '@components';
import { colors, dimensions } from '@foundation';

import { Props } from './types';
import styles from './styles';

const Checkbox = ({ onPress, isSelected, icon }: Props) => {
  const selectedStyles = {
    borderColor: isSelected
      ? colors._newColors.common.transparent
      : colors._newColors.typography.tDisabled,
    borderWidth: isSelected ? 0 : dimensions[1] / 2,
    backgroundColor: isSelected
      ? colors._newColors.primary.yaleBlue
      : colors._newColors.common.white,
  };
  return (
    <Pressable style={[styles.wrapper, selectedStyles]} onPress={onPress}>
      <Show when={isSelected}>{icon}</Show>
    </Pressable>
  );
};

export default Checkbox;
