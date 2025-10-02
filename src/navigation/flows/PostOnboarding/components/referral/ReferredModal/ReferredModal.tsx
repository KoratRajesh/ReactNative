import { AnalyticsManager, AppsFlyerCampaignEnum, EventEnum } from '@managers';
import { BaseButton, ProgressBar, ShareIcon, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import Share, { ShareOptions } from 'react-native-share';
import { useFetchReferralCard, useUserDetailsQuery } from '@hooks';

import FastImage from '@d11/react-native-fast-image';
import type { Props } from './types';
import { colors } from '@foundation';
import styles from './styles';
import React from 'react';

const ReferredModal = ({ title, body1, onClose }: Props) => {
  const { data: obfuscatedReferrerId } = useUserDetailsQuery({
    select: (data) => data?.obfuscatedReferrerId,
  });
  const { data: referralData } = useFetchReferralCard();

  const onPressInviteFriends = async () => {
    const inviteLink = AnalyticsManager.generateAdjustInviteLink(
      `rid_${obfuscatedReferrerId}`,
      AppsFlyerCampaignEnum.ReferToWinInvite
    );
    const options: ShareOptions = {
      url: inviteLink,
      message: referralData?.shareMessage,
    };
    await Share.open(options);
    if (referralData?.progressBarDetails) {
      AnalyticsManager.logEvent({
        eventType: EventEnum.InviteFriendsPopup,
        eventName: 'Invite Friends Button',
        properties: {
          inviteCount: referralData.progressBarDetails.invitedCount,
          maxCount: referralData.progressBarDetails.maxCount,
        },
      });
    }
    // appsFlyer.generateInviteLink(
    //   {
    //     brandDomain: appsFlyerOptions.brandDomain,
    //     channel: '',
    //     campaign: AppsFlyerCampaignEnum.ReferToWinInvite,
    //     customerID: userId ? userId.toString() : '0000',
    //   },
    //   async (link: string) => {
    //     const options: ShareOptions = {
    //       url: link,
    //       message: referralData?.shareMessage,
    //     };
    //     await Share.open(options);
    //     if (referralData?.progressBarDetails) {
    //       AnalyticsManager.logEvent({
    //         eventType: EventEnum.InviteFriendsPopup,
    //         eventName: 'Invite Friends Button',
    //         properties: {
    //           inviteCount: referralData.progressBarDetails.invitedCount,
    //           maxCount: referralData.progressBarDetails.maxCount,
    //         },
    //       });
    //     }
    //   },
    //   async () => {
    //     Logger.error({
    //       error: new Error('Failed to share invite link'),
    //     });
    //   }
    // );
  };
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <View style={styles.modalWrapper}>
        <FastImage
          source={require('@images/common/referFriends.webp')}
          style={{ width: 105, height: 98 }}
        />
        <View
          style={{ flexDirection: 'column', gap: 12, alignItems: 'center' }}
        >
          <StyledText variant="h3">{title}</StyledText>
          <StyledText
            style={{
              color: colors.typography.onyx,
              textAlign: 'center',
            }}
          >
            {body1}
          </StyledText>
        </View>
        {referralData?.progressBarDetails ? (
          <View style={styles.progressBarWrapper}>
            <View style={{ flex: 1 }}>
              <ProgressBar
                borderColor={colors.common.transparent}
                color={colors.primary.yaleBlue}
                variant="sm"
                progress={
                  referralData?.progressBarDetails.invitedCount == 0
                    ? 10
                    : (referralData?.progressBarDetails.invitedCount /
                        referralData?.progressBarDetails.maxCount) *
                      100
                }
              />
            </View>
            <StyledText style={{ height: 15 }}>
              {referralData?.progressBarDetails.invitedCount}/
              {referralData?.progressBarDetails.maxCount}
            </StyledText>
          </View>
        ) : null}
        <View style={{ width: '100%' }}>
          <BaseButton
            icon={<ShareIcon color={colors.common.white} />}
            label={referralData?.ctaText ?? ''}
            onPress={onPressInviteFriends}
          />
        </View>
      </View>
    </View>
  );
};

export default React.memo(ReferredModal);
