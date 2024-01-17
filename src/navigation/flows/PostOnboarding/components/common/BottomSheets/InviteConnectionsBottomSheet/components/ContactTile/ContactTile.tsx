import { BaseButton, StyledText } from '@components';
import { colors } from '@foundation';
import { useInviteContactMutation, useUserDetailsQuery } from '@hooks';
import { AppsFlyerCampaignEnum } from '@managers';
import { Logger } from '@utils';
import Constants from 'expo-constants';

import { Linking, View } from 'react-native';
import appsFlyer from 'react-native-appsflyer';

const appsFlyerOptions: Record<string, string> =
  Constants.expoConfig?.extra?.appsFlyerOptions;
const tileColors = [
  '#92CCF3',
  colors.lilacPurpleExtraLight,
  colors.redAccent,
  colors.orangeAccent,
  colors.coolMint1,
];

const ContactTile = (data: {
  fullName: string;
  commonConnections: number;
  mobileNumber: string;
  hasInvited: boolean;
  inviteText: string;
  remindText: string;
}) => {
  // const { data: message } = useFetchReferralCard({
  //   select: (dataa) => dataa.shareMessage,
  // });

  const { data: userId } = useUserDetailsQuery({
    select: (profile) => profile.userId,
  });

  const {
    fullName,
    commonConnections,
    mobileNumber,
    hasInvited,
    remindText,
    inviteText,
  } = data;
  const { mutate } = useInviteContactMutation({});
  const onPressInvite = (isResend: boolean) => {
    mutate({
      contact: data,
      isRemind: hasInvited,
    });
    appsFlyer.generateInviteLink(
      {
        brandDomain: appsFlyerOptions.brandDomain,
        channel: '',
        campaign: AppsFlyerCampaignEnum.BffInvite,
        customerID: data ? userId?.toString() : '0000',
      },
      async (link: string) => {
        Linking.openURL(
          `whatsapp://send?phone=${mobileNumber}&text=` +
            encodeURIComponent(isResend ? remindText ?? '' : inviteText ?? '') +
            link
        );
      },
      async (err) => {
        Logger.error({
          error: new Error('Failed to share invite link', { cause: err }),
        });
      }
    );
  };

  return (
    <View
      style={{
        flexDirection: 'row',
        marginTop: 20,
        gap: 12,
        width: '100%',
        alignItems: 'center',
        alignContent: 'center',
        justifyContent: 'center',
      }}
    >
      <View
        style={{
          height: 44,
          width: 44,
          borderRadius: 22,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor:
            tileColors[Math.floor(Math.random() * tileColors.length)],
        }}
      >
        <StyledText variant="h2">
          {fullName.substring(0, 1).toUpperCase()}
        </StyledText>
      </View>
      <View
        style={{
          gap: 4,
        }}
      >
        <StyledText variant="b2-m">{fullName}</StyledText>
        <StyledText
          variant="c1"
          style={{
            color: colors.onyx,
          }}
        >
          {'+91 ' + mobileNumber}
        </StyledText>
        <StyledText
          variant="c1-m"
          style={{
            color: colors.blueTypo,
          }}
        >{`${commonConnections} Friends on Schmooze`}</StyledText>
      </View>
      <View
        style={{
          flex: 1,
        }}
      />
      {hasInvited ? (
        <BaseButton
          label={'Remind'}
          size="xs"
          variant="outlined"
          onPress={() => {
            onPressInvite(true);
          }}
        />
      ) : (
        <BaseButton
          label={'Invite'}
          size="xs"
          onPress={() => {
            onPressInvite(false);
          }}
        />
      )}
    </View>
  );
};

export default ContactTile;
