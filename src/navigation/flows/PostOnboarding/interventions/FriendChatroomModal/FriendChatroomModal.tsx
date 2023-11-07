import { BaseButton, StyledText } from '@components';

import { useQueryClient } from '@providers';
import { UserProfile } from '@types';
import { QueryKeyGenerator } from '@utils';
import { Dimensions, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';

const FriendChatroomModal = ({ data }) => {
  const client = useQueryClient();
  const profile = client.getQueryData<UserProfile>(
    QueryKeyGenerator.SelfUser()
  );

  return (
    <View
      style={{
        width: Dimensions.get('screen').width - 40,
        borderRadius: 20,
        gap: 12,
        padding: 16,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
        }}
      >
        <FastImage
          style={styles.userImage}
          source={{
            uri:
              (profile?.userMedia.length ?? 0) > 0
                ? profile?.userMedia[0].photoUrl
                : '',
          }}
        />
        <FastImage
          style={[styles.userImage, { right: 4 }]}
          source={{
            uri: data.profileUrl,
          }}
        />
      </View>
      <StyledText variant="h4">Ready to schmooze together</StyledText>
      <StyledText variant="b2-m">
        {`You're now connected with Ayush. Enjoy Schmoozin' together`}
      </StyledText>
      <BaseButton
        label="Start Chatting"
        size="lg"
        icon={
          <FastImage
            source={require('@images/common/chat-icon-white.webp')}
            style={{
              height: 20,
              width: 20,
            }}
          />
        }
      />
    </View>
  );
};

export default FriendChatroomModal;
