import { BaseButton, StyledText } from '@components';
import { colors, GTMaruFont } from '@foundation';
import { useInviteContactMutation, useUserDetailsQuery } from '@hooks';
import { AnalyticsManager, AppsFlyerCampaignEnum, EventEnum } from '@managers';
import { Logger } from '@utils';
import Constants from 'expo-constants';
import { useMemo } from 'react';

import { Dimensions, Linking, View } from 'react-native';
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
  isLast: boolean;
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
    isLast,
  } = data;
  const { mutate } = useInviteContactMutation({});

  const tileColor = useMemo(
    () => tileColors[Math.floor(Math.random() * tileColors.length)],
    []
  );
  const onPressInvite = (isResend: boolean) => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.InviteConnectionsBottomSheet,
      eventName: 'Invite',
      properties: {
        contact: mobileNumber,
        name: fullName,
        isRemind: isResend,
      },
    });

    mutate({
      contact: data,
      isRemind: hasInvited,
    });

    appsFlyer.generateInviteLink(
      {
        brandDomain: appsFlyerOptions.brandDomain,
        channel: '',
        campaign: AppsFlyerCampaignEnum.ContactConnectionsInvite,
        customerID: data ? userId?.toString() : '0000',
      },
      async (link: string) => {
        console.log(mobileNumber);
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
    <>
      <View
        style={{
          flexDirection: 'row',
          marginTop: 24,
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
            backgroundColor: tileColor,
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
      {isLast ? (
        <View
          style={{
            width: Dimensions.get('screen').width - 40,
            marginTop: 16,
          }}
        >
          <StyledText
            style={{
              fontSize: 8,
              lineHeight: 12,
              fontFamily: GTMaruFont.Italic,
              color: colors.mediumGray,
              textAlign: 'left',
            }}
          >
            ★ These are top suggestions from your phone contacts, considering
            their likelihood to join Schmooze, giving you the chance to earn
            referral perks
          </StyledText>
        </View>
      ) : null}
    </>
  );
};

export default ContactTile;
