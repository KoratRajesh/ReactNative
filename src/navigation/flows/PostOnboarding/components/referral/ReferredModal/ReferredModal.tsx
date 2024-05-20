import { BaseButton, ProgressBar, ShareIcon, StyledText } from '@components';
import { View, Pressable } from 'react-native';
import FastImage from 'react-native-fast-image';
import type { Props } from './types';
import { colors } from '@foundation';
import { useFetchReferralCard, useUserDetailsQuery } from '@hooks';
import styles from './styles';
import appsFlyer from 'react-native-appsflyer';
import Constants from 'expo-constants';
import Share, { ShareOptions } from 'react-native-share';
import { Logger } from '@utils';
import { AnalyticsManager, AppsFlyerCampaignEnum, EventEnum } from '@managers';
const appsFlyerOptions = Constants.expoConfig?.extra?.appsFlyerOptions;
const ReferredModal = ({ title, body1, onClose }: Props) => {
  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
  });
  const { data: referralData } = useFetchReferralCard();

  const onPressInviteFriends = () => {
    appsFlyer.generateInviteLink(
      {
        brandDomain: appsFlyerOptions.brandDomain,
        channel: '',
        campaign: AppsFlyerCampaignEnum.ReferToWinInvite,
        customerID: userId ? userId.toString() : '0000',
      },
      async (link: string) => {
        const options: ShareOptions = {
          url: link,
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
      },
      async () => {
        Logger.error({
          error: new Error('Failed to share invite link'),
        });
      }
    );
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
              color: colors._newColors.typography.onyx,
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
                borderColor={colors._newColors.common.transparent}
                color={colors._newColors.primary.yaleBlue}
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
            icon={<ShareIcon color={colors._newColors.common.white} />}
            label={referralData?.ctaText ?? ''}
            onPress={onPressInviteFriends}
          />
        </View>
      </View>
    </View>
  );
};

export default ReferredModal;
