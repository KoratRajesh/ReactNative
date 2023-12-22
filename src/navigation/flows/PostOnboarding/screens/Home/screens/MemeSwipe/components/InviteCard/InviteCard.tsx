import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import appsFlyer from 'react-native-appsflyer';
import Share, { ShareOptions } from 'react-native-share';
import Constants from 'expo-constants';

import CardFrame from '../CardFrame';
import { BaseButton, StyledText } from '@components';

import { useUserDetailsQuery } from '@hooks';

import { Logger } from '@utils';

import { styles } from './styles';
import { AppsFlyerCampaignEnum } from '@managers';

const appsFlyerOptions: Record<string, string> =
  Constants.expoConfig?.extra?.appsFlyerOptions;

const InviteCard = () => {
  const { data } = useUserDetailsQuery();

  const pressHandler = async () => {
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
    <CardFrame>
      <View style={styles.wrapper}>
        <View style={styles.contentWrapper}>
          <FastImage
            source={require('@assets/images/meme-swipe-screen/minions.webp')}
            style={styles.image}
          />
          <View style={styles.header}>
            <StyledText variant="h3">You have joined the waitlist!</StyledText>
            <StyledText style={styles.headerDescription} variant="b1-m">
              You join 10K+ Indians who will all be let into Schmooze at the
              same time
            </StyledText>
          </View>

          <View style={styles.descriptionContentWrapper}>
            <View style={styles.moreFunWrapper}>
              <StyledText
                style={styles.moreFunText}
                variant="b2-m"
              >{`Because,\nMore people = More Matches = More fun`}</StyledText>
            </View>
            <StyledText style={styles.notifyText} variant="b2-m">
              🔔 You will be notified once we are live in India :)
            </StyledText>
          </View>
        </View>

        <View style={styles.buttonWrapper}>
          <StyledText style={styles.buttonWrapperText} variant="b2-m">
            Help us open sooner 💚
          </StyledText>
          <BaseButton label="Invite Friends" onPress={pressHandler} />
        </View>
      </View>
    </CardFrame>
  );
};

export default InviteCard;
