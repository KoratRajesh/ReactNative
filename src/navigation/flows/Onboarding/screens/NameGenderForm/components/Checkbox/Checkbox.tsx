import { Pressable } from 'react-native';

import { Show } from '@components';
import { colors, dimensions } from '@foundation';

import { Props } from './types';
import styles from './styles';

const Checkbox = ({ onPress, isSelected, icon }: Props) => {
  const selectedStyles = {
    borderColor: isSelected ? colors.transparent : colors.mediumGray,
    borderWidth: isSelected ? 0 : dimensions[1] / 2,
    backgroundColor: isSelected ? colors.steelBlue : colors.white,
  };
  return (
    <Pressable style={[styles.wrapper, selectedStyles]} onPress={onPress}>
      <Show when={isSelected}>{icon}</Show>
    </Pressable>
  );
};

export default Checkbox;
