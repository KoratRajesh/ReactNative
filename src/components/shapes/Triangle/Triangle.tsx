import { ViewStyle, View } from 'react-native';
import styles from './styles';
import { Props } from './types';

const Triangle = ({ size, color, position }: Props) => {
  const wrapperStyles: ViewStyle = {
    borderLeftWidth: size,
    borderRightWidth: size,
    borderBottomWidth: size * 2,
    borderBottomColor: color,
  };
  return (
    <View
      style={[
        styles.triangle,
        wrapperStyles,
        position === 'down' ? styles.inverted : null,
      ]}
    />
  );
};

export default Triangle;
