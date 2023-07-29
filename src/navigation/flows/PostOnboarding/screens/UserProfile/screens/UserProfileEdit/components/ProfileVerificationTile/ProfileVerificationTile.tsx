import { borderRadii, colors, dimensions } from '@foundation';
import { Pressable, View } from 'react-native';
import { Image } from 'expo-image';
import { ArrowIcon, Show, StyledText } from '@components';
import { Props } from './types';
import { useUserDetailsQuery } from '@hooks';

const ProfileVerificationTile = ({ onPress }: Props) => {
  const { data } = useUserDetailsQuery();

  const state = data?.verificationState ?? 'NA';

  console.log('data?.verificationState', data?.verificationState);

  const iconMap = {
    NA: require('@images/profile-verification-screen/verified-icon.webp'),
    UNDER_REVIEW: require('@images/profile-verification-screen/pending-icon.webp'),
    VERIFIED: require('@images/profile-verification-screen/verified-icon.webp'),
    REJECTED: require('@images/profile-verification-screen/rejected-icon.webp'),
  };

  const ctaText = {
    NA: 'Verify your profile',
    UNDER_REVIEW: 'Verification under review',
    VERIFIED: 'Your profile is verified',
    REJECTED: 'Verification failed',
  };

  return (
    <Pressable
      onPress={() => {
        if (state === 'NA' || state === 'REJECTED') {
          onPress();
        }
      }}
    >
      <Show
        when={state !== 'NA'}
        fallback={
          <View
            style={{
              padding: dimensions[3],
              flexDirection: 'row',
              backgroundColor: colors.white,
              borderRadius: borderRadii['sm'],
              alignContent: 'center',
              alignItems: 'center',
              gap: dimensions[1],
            }}
          >
            <Image
              source={iconMap[state]}
              style={{
                height: 32,
                width: 32,
              }}
            />
            <StyledText variant="b1-m">Verify your profile</StyledText>
            <View style={{ flex: 1 }} />
            <StyledText style={{ color: colors.blueTypo }} variant="b1-m">
              Verify
            </StyledText>
            <ArrowIcon color={colors.blueTypo} />
          </View>
        }
      >
        <View
          style={{
            padding: dimensions[3],
            flexDirection: 'row',
            backgroundColor: colors.white,
            borderRadius: borderRadii['sm'],
            alignContent: 'center',
            alignItems: 'center',
            gap: dimensions[1],
          }}
        >
          <Image
            source={iconMap[state]}
            style={{
              height: 32,
              width: 32,
            }}
          />
          <StyledText variant="b1-m">{ctaText[state]}</StyledText>
          <View style={{ flex: 1 }} />
          <Show when={state === 'REJECTED'}>
            <StyledText style={{ color: colors.blueTypo }} variant="b1-m">
              Reverify
            </StyledText>
          </Show>
          <Show when={state === 'REJECTED'}>
            <ArrowIcon color={colors.blueTypo} />
          </Show>
        </View>
      </Show>
    </Pressable>
  );
};

export default ProfileVerificationTile;
