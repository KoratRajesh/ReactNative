import { View } from 'react-native';

import FastImage from 'react-native-fast-image';
import { ForwardIcon, StyledText, TextButton } from '@components';

import { useChatListQuery, useRecentlySharedUserListQuery } from '@hooks';
import { useContactsPermission } from '../../../../hooks';

import styles from './styles';
import { dimensions } from '@foundation';

import type { Props } from './types';
import { AnalyticsManager, EventEnum } from '@managers';

const ContactsPermissionCard = ({ onSharePress }: Props) => {
  const { data: recentlySharedUserList } = useRecentlySharedUserListQuery();
  const { data: matchesChatList } = useChatListQuery({
    chatListType: 'matchesAndOutreach',
    chatRoomType: 'both',
  });
  const { data: friendsChatList } = useChatListQuery({
    chatListType: 'friends',
    chatRoomType: 'both',
  });

  const hasNoChats =
    matchesChatList?.length === 0 &&
    friendsChatList?.length === 0 &&
    recentlySharedUserList?.length == 0;

  const { permissionStatus, requestPermission } = useContactsPermission();

  const isBlueCardVisible = hasNoChats || permissionStatus !== 'GRANTED';

  let desc = '';
  let buttonLabel = '';
  switch (permissionStatus) {
    case 'NOT_PROMPTED':
    case 'PROMPTED':
      buttonLabel = 'Allow access';
      desc = 'We need contacts access to share memes to your friends!';
      break;
    case 'DENIED':
      buttonLabel = 'Open Settings';
      desc = 'We need contacts access to share memes to your friends!';
      break;
    case 'GRANTED':
      buttonLabel = 'Share';
      desc = 'Friends are waiting for memes, share laughs in one click.';
      break;
  }

  const pressHandler = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ShareBottomSheet,
      eventName: buttonLabel,
    });
    if (permissionStatus === 'GRANTED') {
      onSharePress();
    } else {
      requestPermission();
    }
  };

  return (
    <View
      style={[
        styles.wrapper,
        isBlueCardVisible ? styles.blueWrapper : styles.shadowWrapper,
      ]}
    >
      <View style={styles.infoWrapper}>
        <View style={styles.infoContentWrapper}>
          <StyledText style={styles.title} variant="h4">
            Share with your friends
          </StyledText>
          <StyledText style={styles.description} variant="b2-m">
            {desc}
          </StyledText>
        </View>
        <FastImage
          resizeMode="contain"
          style={styles.inviteImage}
          source={
            isBlueCardVisible
              ? require('@images/meme-swipe-screen/share-friends.webp')
              : require('@images/meme-swipe-screen/invite-friends.webp')
          }
        />
      </View>
      <TextButton
        colorScheme="blue"
        icon={<ForwardIcon size={dimensions[3]} />}
        label={buttonLabel}
        size="lg"
        onPress={pressHandler}
      />
    </View>
  );
};

export default ContactsPermissionCard;
