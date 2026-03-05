import { TouchableOpacity } from 'react-native';

import { StyledText } from '@components';

import styles from './styles';
import { colors } from '@foundation';

import type { Props } from './types';

const MenuOption = ({
  icon,
  label,
  onPress,
  labelColor = colors.typography.vampireBlack,
  iconPosition = 'right',
}: Props) => {
  const labelStyle = { color: labelColor };

  return (
    <TouchableOpacity style={styles.wrapper} onPress={onPress}>
      {iconPosition === 'left' && icon}
      <StyledText style={labelStyle} variant="b2-m">
        {label}
      </StyledText>
      {iconPosition === 'right' && icon}
    </TouchableOpacity>
  );
};

export default MenuOption;
