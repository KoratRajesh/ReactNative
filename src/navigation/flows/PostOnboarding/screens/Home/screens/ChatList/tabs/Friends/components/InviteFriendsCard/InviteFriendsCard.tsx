import { View } from 'react-native';
import { Image } from 'expo-image';
import { BaseButton, PlusIcon, StyledText } from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

const InviteFriendsCard = () => {
  return (
    <View style={styles.wrapper}>
      <Image
        source={require('@images/chat-list-screen/invite-friends.webp')}
        style={styles.image}
      />

      <View style={styles.contentWrapper}>
        <View style={styles.headerWrapper}>
          <StyledText variant="h4">Bring your own friends!</StyledText>
          <StyledText style={styles.description} variant="b2-m">
            Connect with friends already on Schmooze or invite them to join :)
          </StyledText>
        </View>
      </View>
      <View
        style={{
          width: '100%',
          height: 40,
        }}
      >
        <BaseButton
          icon={<PlusIcon size={dimensions[4]} />}
          label="Add friends"
        />
      </View>
    </View>
  );
};

export default InviteFriendsCard;
