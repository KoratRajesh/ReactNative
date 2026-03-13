import {
  ArrowIcon,
  BottomSheet,
  BottomSheetRef,
  StyledText,
} from '@components';
import { colors } from '@foundation';
import { Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import styles from './styles';

import { useRef } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';
import { useFetchReferralCard } from '@hooks';
import { ReferralBottomSheet } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileOverview/components';

const MiniInviteCard = ({ friendsCount }: { friendsCount: number }) => {
  const referralSheetRef = useRef<BottomSheetRef>(null);
  const { data: referralCardData } = useFetchReferralCard();

  const onPressInviteFriends = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ChatsScreenFriends,
      eventName: 'Add friends button',
      properties: {
        friends_count: friendsCount,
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
    //     customerID: userId ? userId.toString() : '0000',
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
    <Pressable style={styles.wrapper} onPress={onPressInviteFriends}>
      <FastImage
        source={require('@images/chat-screen/inviteFriends.webp')}
        style={styles.logo}
      />
      <StyledText>Invite friends to Schmooze</StyledText>
      <View style={styles.arrow}>
        <ArrowIcon color={colors.primary.yaleBlue} size={16} />
      </View>
      <BottomSheet ref={referralSheetRef} paddingBottom={0}>
        <ReferralBottomSheet source="friends tab" />
      </BottomSheet>
    </Pressable>
  );
};

export default MiniInviteCard;
