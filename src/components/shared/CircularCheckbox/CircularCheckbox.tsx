import { View } from 'react-native';
import styles from './styles';
import type { Props } from './types';

const CircularCheckbox = ({ isSelected, icon }: Props) => {
  return (
    <View
      style={[
        styles.iconWrapper,
        isSelected ? styles.selectedIconWrapper : null,
      ]}
    >
      {icon}
    </View>
  );
};

export default CircularCheckbox;
