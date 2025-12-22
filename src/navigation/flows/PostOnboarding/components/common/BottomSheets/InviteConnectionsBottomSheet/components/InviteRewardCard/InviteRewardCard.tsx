import { StyledText } from '@components';
import { colors } from '@foundation';
import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import styles from './styles';

const InviteRewardCard = () => {
  return (
    <View style={styles.wrapper}>
      <FastImage
        resizeMode="contain"
        source={require('@images/user-profile/free-item.webp')}
        style={styles.icon}
      />
      <View style={styles.textWrapper}>
        <StyledText variant="h4">How to Claim?</StyledText>
        <StyledText
          variant="b2-m"
          style={{
            color: colors.typography.onyx,
          }}
        >
          You get your reward one friend installed and start swiping memes.
        </StyledText>
      </View>
    </View>
  );
};

export default InviteRewardCard;
