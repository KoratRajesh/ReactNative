import { Text } from 'react-native';

import styles from './styles';
import { textVariants } from '@foundation';

import { Props } from './types';

const StyledText = ({ children, style, variant = 'b1-m', ...props }: Props) => {
  const fontStyle = textVariants[variant];

  return (
    <Text style={[styles.text, style, fontStyle]} {...props}>
      {children}
    </Text>
  );
};

export { StyledText };
