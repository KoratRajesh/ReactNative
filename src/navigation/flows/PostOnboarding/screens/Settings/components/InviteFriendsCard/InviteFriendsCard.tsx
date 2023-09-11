import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import * as Haptics from 'expo-haptics';
import Share, { ShareOptions } from 'react-native-share';
import Constants from 'expo-constants';
import appsFlyer from 'react-native-appsflyer';

import { StyledText } from '@components';

import { useUserDetailsQuery } from '@hooks';

import { Logger } from '@utils';

import styles from './styles';
import { AnalyticsManager, EventEnum } from '@managers';

const appsFlyerOptions: Record<string, string> =
  Constants.expoConfig?.extra?.appsFlyerOptions;

const InviteFriendsCard = () => {
  const { data } = useUserDetailsQuery();
  const onPress = async () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.PreferencesScreen,
      eventName: 'Invite friends',
    });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    appsFlyer.generateInviteLink(
      {
        brandDomain: appsFlyerOptions.brandDomain,
        channel: '',
        campaign: appsFlyerOptions.campaign,
        customerID: data ? data.userId.toString() : '0000',
      },
      async (link: string) => {
        const options: ShareOptions = {
          url: link,
          message: `Yo! I joined Schmooze. Such an amazing app to be on. You should definitely check it out. You can download the app from here: `,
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
      <View style={styles.contentWrapper}>
        <View style={styles.contentTextWrapper}>
          <StyledText style={styles.cardTitle} variant="h4">
            Bring your own friends!
          </StyledText>
          <StyledText style={styles.cardDescription} variant="b2-m">
            Memes are more fun when you can share ‘em. Invite your friends to
            join Schmooze!
          </StyledText>
        </View>

        <FastImage
          source={require('@images/settings-screen/invite-friends-icon.webp')}
          style={styles.icon}
        />
      </View>
      <Pressable
        accessible
        accessibilityRole="button"
        style={styles.button}
        onPress={onPress}
      >
        <StyledText style={styles.label} variant="h4">
          Invite friends
        </StyledText>
      </Pressable>
    </View>
  );
};

export default InviteFriendsCard;
