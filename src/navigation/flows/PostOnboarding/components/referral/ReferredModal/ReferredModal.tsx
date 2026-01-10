import { AnalyticsManager, AppsFlyerCampaignEnum, EventEnum } from '@managers';
import { PrimaryButton, ProgressBar, ShareIcon, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import Share, { ShareOptions } from 'react-native-share';
import {
  useFetchReferralCard,
  useInterventionQueue,
  useUserDetailsQuery,
} from '@hooks';

import FastImage from '@d11/react-native-fast-image';
import type { Props } from './types';
import { colors } from '@foundation';
import styles from './styles';
import React, { useEffect } from 'react';

const ReferredModal = ({ title, body1, onClose }: Props) => {
  const { data: obfuscatedReferrerId } = useUserDetailsQuery({
    select: (data) => data?.obfuscatedReferrerId,
  });
  const { data: referralData } = useFetchReferralCard();
  const { processNextIntervention } = useInterventionQueue();

  const invited_count = referralData?.progressBarDetails?.invitedCount ?? 0;
  const max_count = referralData?.progressBarDetails?.maxCount ?? 0;
  const referral_ab_exp_variant = referralData?.userVariant ?? '';
  const referral_reward_eligible = referralData?.isEligible ?? false;

  const onPressInviteFriends = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ReferralSuccessPopup,
      eventName: 'Clicked',
      properties: {
        reward_type: 'u1_reward',
        invited_count,
        max_count,
        referral_ab_exp_variant,
        referral_reward_eligible,
        cta: 'invite_friends',
      },
    });
    const inviteLink = AnalyticsManager.generateAdjustInviteLink(
      `rid_${obfuscatedReferrerId}`,
      AppsFlyerCampaignEnum.ReferToWinInvite
    );
    const options: ShareOptions = {
      url: inviteLink,
      message: referralData?.shareMessage,
    };
    await Share.open(options);
    processNextIntervention();
  };

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.ReferralSuccessPopup,
      eventName: 'Appeared',
      properties: {
        reward_type: 'u1_reward',
        invited_count,
        max_count,
        referral_ab_exp_variant,
        referral_reward_eligible,
        cta: 'invite_friends',
      },
    });
  }, [
    invited_count,
    max_count,
    referral_ab_exp_variant,
    referral_reward_eligible,
  ]);

  const progressBarDetails = referralData?.progressBarDetails;

  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <View style={styles.modalWrapper}>
        <FastImage
          resizeMode="contain"
          style={styles.image}
          source={{
            uri: 'https://drogon.schmooze.tech/v1/third-party/s3/assets/schmooze-media/static-assets/app-assets/referral/normalinvite.webp',
          }}
        />
        <View style={styles.textWrapper}>
          <StyledText variant="h3">{title}</StyledText>
          <StyledText style={styles.subtitle}>{body1}</StyledText>
        </View>
        {progressBarDetails ? (
          <View style={styles.progressBarWrapper}>
            <View style={styles.progressBar}>
              <ProgressBar
                borderColor={colors.common.transparent}
                color={colors.primary.yaleBlue}
                variant="sm"
                progress={
                  progressBarDetails.invitedCount == 0
                    ? 10
                    : (progressBarDetails.invitedCount /
                        progressBarDetails.maxCount) *
                      100
                }
              />
            </View>
            <StyledText style={styles.progressCount} variant="c1-m">
              {progressBarDetails.invitedCount}/{progressBarDetails.maxCount}
            </StyledText>
          </View>
        ) : null}
        <PrimaryButton
          label={'Invite friends'}
          icon={
            <ShareIcon color={colors.common.white} size={16} strokeWidth={2} />
          }
          onPress={onPressInviteFriends}
        />
      </View>
    </View>
  );
};

export default React.memo(ReferredModal);
