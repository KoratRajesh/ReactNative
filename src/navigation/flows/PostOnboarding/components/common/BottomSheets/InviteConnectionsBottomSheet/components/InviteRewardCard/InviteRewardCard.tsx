import { StyledText } from '@components';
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
        <StyledText style={styles.infoText} variant="b2-m">
          You get your reward one friend installed and start swiping memes.
        </StyledText>
      </View>
    </View>
  );
};

export default InviteRewardCard;
