import { Pressable } from 'react-native';
import styles from './styles';
import { ShareIcon, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { Props } from './types';

const ShareWithFriendsButton = ({ onTapShare }: Props) => {
  return (
    <Pressable style={styles.buttonWrapper} onPress={onTapShare}>
      <ShareIcon color={colors.typography.tDisabled} size={dimensions[4]} />
      <StyledText style={styles.buttonText} variant="b2-m">
        Share with my friends
      </StyledText>
    </Pressable>
  );
};

export default ShareWithFriendsButton;
