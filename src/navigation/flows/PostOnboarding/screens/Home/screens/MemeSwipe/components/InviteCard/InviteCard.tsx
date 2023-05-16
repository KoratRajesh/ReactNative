import { View } from 'react-native';
import CardFrame from '../CardFrame';
import { Image } from 'expo-image';
import { styles } from './styles';
import { Button, StyledText } from '@components';
import appsFlyer from 'react-native-appsflyer';
import Constants from 'expo-constants';
import Share, { ShareOptions } from 'react-native-share';
import { useUserDetailsQuery } from '@hooks';
import { Logger } from '@utils';

const appsFlyerOptions: Record<string, string> =
  Constants.expoConfig?.extra?.appsFlyerOptions;
const InviteCard = () => {
  const { data } = useUserDetailsQuery();

  const onPress = async () => {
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
    <CardFrame>
      <View
        style={{
          flexGrow: 1,
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        <View>
          <View style={styles.imageContainer}>
            <Image
              source={require('@assets/images/meme-swipe-screen/minnions.webp')}
              style={styles.image}
            />
          </View>
          <StyledText style={styles.waitingListText} variant="b-ultra">
            You have joined the waitlist!
          </StyledText>
          <StyledText style={styles.extraText} variant="b1">
            You join 10K+ Indians who will all be let into Schmooze at the same
            time
          </StyledText>
          <View style={styles.moreFunView}>
            <StyledText
              style={styles.moreFunText}
              variant="b2-m"
            >{`Because,\nMore people = More Matches = More fun`}</StyledText>
          </View>
          <StyledText
            style={styles.notifyText}
            variant="b1"
          >{`🔔 You will be notified once we are live in \nIndia :)`}</StyledText>
        </View>
        <View style={styles.buttonView}>
          <StyledText
            style={styles.helpText}
            variant="b2"
          >{`Help us open sooner 💚`}</StyledText>
          <Button
            colorScheme="purple"
            // icon={<EditIcon size={dimensions[4]} />}
            label="Invite Friends"
            variant="primary"
            onPress={onPress}
          />
        </View>
      </View>
      {/* TODO: Replace hardcoded blurhash value with actual value. */}
    </CardFrame>
  );
};

export default InviteCard;
