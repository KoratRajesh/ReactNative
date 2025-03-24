import { Pressable } from 'react-native';
import styles from './styles';
import { ShareIcon, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { Props } from './types';

const ShareWithFriendsButton = ({ onTapShare }: Props) => {
  return (
    <Pressable style={styles.buttonWrapper} onPress={onTapShare}>
      <ShareIcon color={colors.common.white} size={dimensions[4]} />
      <StyledText style={styles.buttonText} variant="h4">
        Share with friends
      </StyledText>
    </Pressable>
  );
};

export default ShareWithFriendsButton;
