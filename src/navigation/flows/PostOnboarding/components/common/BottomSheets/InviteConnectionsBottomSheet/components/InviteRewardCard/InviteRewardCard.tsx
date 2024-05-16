import { StyledText } from '@components';
import { colors } from '@foundation';

import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';

const InviteRewardCard = () => {
  return (
    <View style={styles.wrapper}>
      <View style={styles.topWrapper}>
        <FastImage
          source={require('@images/chat-screen/inviteFriends.webp')}
          style={{
            width: 32,
            height: 24,
          }}
        />
        <StyledText variant="h4">How to Claim?</StyledText>
      </View>
      <StyledText
        variant="b2-m"
        style={{
          color: colors._newColors.typography.onyx,
        }}
      >
        You get your reward once 2 friends complete the profile 100% and start
        swiping memes.
      </StyledText>
    </View>
  );
};

export default InviteRewardCard;
