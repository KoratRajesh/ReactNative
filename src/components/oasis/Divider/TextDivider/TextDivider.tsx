import { View, ViewStyle } from 'react-native';
import StyledText from '../../StyledText';
import styles from './styles';
import { Props } from './types';
import { colors } from '@foundation';
const TextDivider = ({ text, variant }: Props) => {
  const bgStyles: ViewStyle = {
    backgroundColor:
      variant === 'blue'
        ? colors._newColors.divider.dividerBlueDiv
        : colors._newColors.divider.dividerWhiteDiv,
  };
  return (
    <View style={styles.dividerWrapper}>
      <View style={[styles.dividerLine, bgStyles]} />
      <StyledText style={styles.dividerText} variant="b2-m">
        {text}
      </StyledText>
      <View style={[styles.dividerLine, bgStyles]} />
    </View>
  );
};

export default TextDivider;
