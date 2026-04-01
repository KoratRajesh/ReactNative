import { View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import {
  BaseButton,
  BottomSheet,
  BottomSheetRef,
  PlusIcon,
  StyledText,
} from '@components';

import styles from './styles';
import { dimensions } from '@foundation';

import { ReferralBottomSheet } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileOverview/components';
import { useRef } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';
import { useFetchReferralCard } from '@hooks';

const InviteFriendsCard = () => {
  const referralSheetRef = useRef<BottomSheetRef>(null);
  const { data: referralCardData } = useFetchReferralCard();
  const onPressInviteFriends = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ChatsScreenFriends,
      eventName: 'Add friends button',
      properties: {
        friends_count: 0,
        invited_count: referralCardData?.progressBarDetails?.invitedCount ?? 0,
        max_count: referralCardData?.progressBarDetails?.maxCount ?? 0,
        referral_ab_exp_variant: referralCardData?.userVariant ?? '',
        referral_reward_eligible: referralCardData?.isEligible ?? false,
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
        source={require('@images/chat-list-screen/invite-friends-new.webp')}
        style={styles.image}
      />

      <View style={styles.contentWrapper}>
        <View style={styles.headerWrapper}>
          <StyledText variant="h4">Chat with your friends!</StyledText>
          <StyledText style={styles.description} variant="b2-m">
            Add your friends to share memes you see on Schmooze (and maybe help
            them find a date!)
          </StyledText>
        </View>
      </View>

      <BaseButton
        icon={<PlusIcon size={dimensions[4]} />}
        label="Add friends"
        size="lg"
        onPress={onPressInviteFriends}
      />
      <BottomSheet ref={referralSheetRef} paddingBottom={0}>
        <ReferralBottomSheet source="Chats" />
      </BottomSheet>
    </View>
  );
};

export default InviteFriendsCard;
