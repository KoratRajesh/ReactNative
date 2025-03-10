import { Pressable } from 'react-native';
import styles from './styles';
import { StyledText, UnpinIcon } from '@components';
import { colors, dimensions } from '@foundation';
import { Props } from './types';

const RemoveFromProfileButtons = ({ onTapRemove }: Props) => {
  return (
    <Pressable style={styles.buttonWrapper} onPress={onTapRemove}>
      <UnpinIcon color={colors.background.tidalGreen} size={dimensions[5]} />
      <StyledText style={styles.buttonText} variant="b2">
        Remove from profile
      </StyledText>
    </Pressable>
  );
};

export default RemoveFromProfileButtons;
