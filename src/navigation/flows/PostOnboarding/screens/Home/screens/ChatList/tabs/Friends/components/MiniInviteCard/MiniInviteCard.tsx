import { ArrowIcon, BottomSheetRef, StyledText } from '@components';
import { colors } from '@foundation';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';

import { InviteConnectionsBottomSheet } from '@navigation/flows/PostOnboarding/components';
import { useRef } from 'react';

const MiniInviteCard = () => {
  const referralSheetRef = useRef<BottomSheetRef>(null);
  const onPressInviteFriends = () => {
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
        <ArrowIcon color={colors.blueTypo} size={16} />
      </View>
      <InviteConnectionsBottomSheet
        ref={referralSheetRef}
        showRewardCard={false}
        onDismiss={() => {
          console.log('');
        }}
      />
    </Pressable>
  );
};

export default MiniInviteCard;
