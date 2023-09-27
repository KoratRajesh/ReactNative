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
import { AnalyticsManager, EventEnum } from '@managers';
const appsFlyerOptions = Constants.expoConfig?.extra?.appsFlyerOptions;
const ReferredModal = ({ title, body1, onClose }: Props) => {
  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
  });
  const { data: progressBarDetails } = useFetchReferralCard({
    select: (data) => data.progressBarDetails,
  });

  const onPressInviteFriends = () => {
    appsFlyer.generateInviteLink(
      {
        brandDomain: appsFlyerOptions.brandDomain,
        channel: '',
        campaign: appsFlyerOptions.campaign,
        customerID: userId ? userId.toString() : '0000',
      },
      async (link: string) => {
        const options: ShareOptions = {
          url: link,
          message:
            progressBarDetails && progressBarDetails.invitedCount < 2
              ? `Did you hear about this app called Schmooze? You get to swipe memes and match with people. It’s been so different and fun dating this way. I feel you should totally try it out!🥳\n
          Join through my referral link, and we both get some SuperVibes to help you match if you are in the first 10 to join! 😄\n
          Download the app and join me.\n`
              : 'Yo! I joined Schmooze. Such an amazing app to be on. You should definitely check it out. You can download the app from here:  https://link.schmooze.tech/q0DU/7t9sg37w',
        };
        await Share.open(options);
        if (progressBarDetails) {
          AnalyticsManager.logEvent({
            eventType: EventEnum.InviteFriendsPopup,
            eventName: 'Invite Friends Button',
            properties: {
              inviteCount: progressBarDetails.invitedCount,
              maxCount: progressBarDetails.maxCount,
            },
          });
        }
      },
      async (err) => {
        Logger.error({
          error: new Error('Failed to share invite link', { cause: err }),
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
          <StyledText style={{ color: colors.onyxBlue, textAlign: 'center' }}>
            {body1}
          </StyledText>
        </View>
        {progressBarDetails ? (
          <View style={styles.progressBarWrapper}>
            <View style={{ flex: 1 }}>
              <ProgressBar
                borderColor={colors.transparent}
                color={colors.steelBlue}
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
            <StyledText style={{ height: 15 }}>
              {progressBarDetails.invitedCount}/{progressBarDetails.maxCount}
            </StyledText>
          </View>
        ) : null}
        <View style={{ width: '100%' }}>
          <BaseButton
            icon={<ShareIcon color={colors.white} />}
            label="Invite Friends"
            onPress={onPressInviteFriends}
          />
        </View>
      </View>
    </View>
  );
};

export default ReferredModal;
