import { Image, View } from 'react-native';

import { Button, InnerShadowView, PlusIcon, StyledText } from '@components';

import styles from './styles';
import { dimensions, innerShadows } from '@foundation';

const InviteFriendsCard = () => {
  return (
    <InnerShadowView shadowOffset={innerShadows['md']} style={styles.wrapper}>
      <Image
        source={require('@images/chat-list-screen/invite-friends.webp')}
        style={styles.image}
      />

      <View style={styles.contentWrapper}>
        <View style={styles.headerWrapper}>
          <StyledText variant="h3">Bring your own friends!</StyledText>
          <StyledText style={styles.description} variant="b2-m">
            Connect with friends already on Schmooze or invite them to join :)
          </StyledText>
        </View>
        <View style={styles.detailsWrapper}>
          <View style={styles.coinWrapper}>
            <Image
              source={require('@images/chat-list-screen/coin.webp')}
              style={styles.coin}
            />
            <StyledText variant="c1-m">Earn 250 Schmooze Coins</StyledText>
          </View>
          <StyledText style={styles.caption} variant="c1-m">
            For every friend joining you through invite
          </StyledText>
        </View>
      </View>

      <Button
        colorScheme="yellow"
        icon={<PlusIcon size={dimensions[4]} />}
        label="Add friends"
        variant="primary"
      />
    </InnerShadowView>
  );
};

export default InviteFriendsCard;
