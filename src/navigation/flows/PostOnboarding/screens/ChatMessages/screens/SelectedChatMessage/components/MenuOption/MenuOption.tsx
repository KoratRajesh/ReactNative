import { Pressable } from 'react-native';

import { StyledText } from '@components';

import styles from './styles';
import { colors } from '@foundation';

import type { Props } from './types';

const MenuOption = ({
  icon,
  label,
  onPress,
  labelColor = colors._newColors.typography.vampireBlack,
}: Props) => {
  const labelStyle = { color: labelColor };

  return (
    <Pressable style={styles.wrapper} onPress={onPress}>
      <StyledText style={labelStyle} variant="b2-m">
        {label}
      </StyledText>
      {icon}
    </Pressable>
  );
};

export default MenuOption;
