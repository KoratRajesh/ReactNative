import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { BaseButton, PlusIcon, StyledText } from '@components';

import styles from './styles';
import { dimensions } from '@foundation';
import appsFlyer from 'react-native-appsflyer';
import Constants from 'expo-constants';
import Share, { ShareOptions } from 'react-native-share';
import { useFetchReferralCard, useUserDetailsQuery } from '@hooks';

import { Logger } from '@utils';
import { AppsFlyerCampaignEnum } from '@managers';

const appsFlyerOptions: Record<string, string> =
  Constants.expoConfig?.extra?.appsFlyerOptions;
const InviteFriendsCard = () => {
  const { data } = useUserDetailsQuery();
  const { data: shareMessage } = useFetchReferralCard({
    select: (data) => data.shareMessage,
  });

  const onPressInviteFriends = () => {
    appsFlyer.generateInviteLink(
      {
        brandDomain: appsFlyerOptions.brandDomain,
        channel: '',
        campaign: AppsFlyerCampaignEnum.BffInvite,
        customerID: data ? data.userId.toString() : '0000',
      },
      async (link: string) => {
        const options: ShareOptions = {
          url: link,
          message: shareMessage,
        };
        await Share.open(options);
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
      <View
        style={{
          width: '100%',
          height: 40,
        }}
      >
        <BaseButton
          icon={<PlusIcon size={dimensions[4]} />}
          label="Add friends"
          onPress={onPressInviteFriends}
        />
      </View>
    </View>
  );
};

export default InviteFriendsCard;
