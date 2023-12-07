import { ArrowIcon, StyledText } from '@components';
import { colors } from '@foundation';
import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';
import appsFlyer from 'react-native-appsflyer';
import Constants from 'expo-constants';
import { useFetchReferralCard, useUserDetailsQuery } from '@hooks';
import Share, { ShareOptions } from 'react-native-share';
import { Logger } from '@utils';
import { AppsFlyerCampaignEnum } from '@managers';

const appsFlyerOptions: Record<string, string> =
  Constants.expoConfig?.extra?.appsFlyerOptions;
const MiniInviteCard = () => {
  const { data: userId } = useUserDetailsQuery({
    select: (data) => data.userId,
  });
  const { data: shareMessage } = useFetchReferralCard({
    select: (data) => data.shareMessage,
  });

  const onPressInviteFriends = () => {
    appsFlyer.generateInviteLink(
      {
        brandDomain: appsFlyerOptions.brandDomain,
        channel: '',
        campaign: AppsFlyerCampaignEnum.BffInvite,
        customerID: userId ? userId.toString() : '0000',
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
    <Pressable style={styles.wrapper} onPress={onPressInviteFriends}>
      <FastImage
        source={require('@images/chat-screen/inviteFriends.webp')}
        style={styles.logo}
      />
      <StyledText>Invite your friends!</StyledText>
      <View style={styles.arrow}>
        <ArrowIcon color={colors.blueTypo} size={16} />
      </View>
    </Pressable>
  );
};

export default MiniInviteCard;
