import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { BaseButton, BottomSheetRef, PlusIcon, StyledText } from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

import { InviteConnectionsBottomSheet } from '@navigation/flows/PostOnboarding/components';
import { useRef } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';

const InviteFriendsCard = () => {
  const referralSheetRef = useRef<BottomSheetRef>(null);
  const onPressInviteFriends = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ChatsScreenFriends,
      eventName: 'Add friends button',
      properties: {
        friends_count: 0,
      },
    });
    // appsFlyer.generateInviteLink(
    //   {
    //     brandDomain: appsFlyerOptions.brandDomain,
    //     channel: '',
    //     campaign: AppsFlyerCampaignEnum.BffInvite,
    //     customerID: data ? data.userId.toString() : '0000',
    //   },
    //   async (link: string) => {
    //     const options: ShareOptions = {
    //       url: link,
    //       message: shareMessage,
    //     };
    //     await Share.open(options);
    //   },
    //   async (err) => {
    //     Logger.error({
    //       error: new Error('Failed to share invite link', { cause: err }),
    //     });
    //   }
    // );
    referralSheetRef.current?.present();
  };
  return (
    <View style={styles.wrapper}>
      <FastImage
        source={require('@images/chat-list-screen/invite-friends.webp')}
        style={styles.image}
      />

      <View style={styles.contentWrapper}>
        <View style={styles.headerWrapper}>
          <StyledText variant="h4">Chat with your friends!</StyledText>
          <StyledText style={styles.description} variant="b2-m">
            We know you enjoy memes with your friends. So, chat with your
            friends here!
          </StyledText>
        </View>
      </View>

      <BaseButton
        icon={<PlusIcon size={dimensions[4]} />}
        label="Add friends"
        size="lg"
        onPress={onPressInviteFriends}
      />
      <InviteConnectionsBottomSheet
        ref={referralSheetRef}
        showRewardCard={false}
      />
    </View>
  );
};

export default InviteFriendsCard;
