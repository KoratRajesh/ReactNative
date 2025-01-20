import { AnalyticsManager, AppsFlyerCampaignEnum, EventEnum } from '@managers';
import { BaseButton, StyledText } from '@components';
import { Dimensions, Linking, View } from 'react-native';
import { GTMaruFont, colors } from '@foundation';
import { useInviteContactMutation, useUserDetailsQuery } from '@hooks';

import { useMemo } from 'react';

const tileColors = ['#92CCF3', colors.semantics.cinnamonRed];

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

  const { data: obfuscatedReferrerId } = useUserDetailsQuery({
    select: (profile) => profile?.obfuscatedReferrerId,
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

    const inviteLink = AnalyticsManager.generateAdjustInviteLink(
      `rid_${obfuscatedReferrerId}`,
      AppsFlyerCampaignEnum.ContactConnectionsInvite
    );
    if (inviteLink) {
      Linking.openURL(
        `whatsapp://send?phone=${mobileNumber}&text=` +
          encodeURIComponent(isResend ? remindText ?? '' : inviteText ?? '') +
          inviteLink
      );
    }
    // appsFlyer.generateInviteLink(
    //   {
    //     brandDomain: appsFlyerOptions.brandDomain,
    //     channel: '',
    //     campaign: AppsFlyerCampaignEnum.ContactConnectionsInvite,
    //     customerID: data ? userId?.toString() : '0000',
    //   },
    //   async (link: string) => {
    //     Linking.openURL(
    //       `whatsapp://send?phone=${mobileNumber}&text=` +
    //         encodeURIComponent(isResend ? remindText ?? '' : inviteText ?? '') +
    //         link
    //     );
    //   },
    //   async () => {
    //     Logger.error({
    //       error: new Error('Failed to share invite link'),
    //     });
    //   }
    // );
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
              color: colors.typography.onyx,
            }}
          >
            {'+91 ' + mobileNumber}
          </StyledText>
          <StyledText
            variant="c1-m"
            style={{
              color: colors.primary.yaleBlue,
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
              color: colors.typography.tDisabled,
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
