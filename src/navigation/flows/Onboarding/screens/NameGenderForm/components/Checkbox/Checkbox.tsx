import { Show } from '@components';
import { Pressable } from 'react-native';
import { Props } from './types';
import styles from './styles';
import { colors, dimensions } from '@foundation';

const Checkbox = ({ onPress, isSelected, icon }: Props) => {
  const selectedStyles = {
    borderColor: isSelected ? colors.transparent : colors.blueB1,
    borderWidth: isSelected ? 0 : dimensions[1] / 2,
    backgroundColor: isSelected ? colors.steelBlue : colors.paleBlue,
  };
  return (
    <Pressable style={[styles.wrapper, selectedStyles]} onPress={onPress}>
      <Show when={isSelected}>{icon}</Show>
    </Pressable>
  );
};

export default Checkbox;
