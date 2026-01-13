import {
  ClockIcon,
  PrimaryButton,
  ProfileBoostIcon,
  StyledText,
} from '@components';
import { AnalyticsManager, EventEnum } from '@managers';
import { Dimensions, Pressable, View } from 'react-native';

import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import { useBoostProfileMutation, useFetchAvailableItems } from '@hooks';
import { useUserDetailsQuery } from '@hooks/userDetails';
import { convertBase100ToHex } from '@utils';

const ActivateBoostModal = ({
  onDismiss,
  onBoostProfile,
  source,
}: {
  onDismiss: () => void;
  onBoostProfile: () => void;
  source:
    | 'Boost Profile Meme Intro Card'
    | 'Profile Landing Page'
    | 'Boost Upsell Nudge';
}) => {
  const { data: profilePhoto } = useUserDetailsQuery({
    select: (data) => data.userMedia[0]?.photoUrl,
  });

  const { data: availableItems } = useFetchAvailableItems();
  const total1DayBoost = availableItems?.itemsAvailable?.boostProfile1Day ?? 0;
  const { mutate: boostProfile } = useBoostProfileMutation({});
  const endsInHrsInfo = `Ends in ${
    total1DayBoost > 0 ? 24 : 6
  }hrs from the activation`;
  return (
    <View
      style={{
        flex: 1,
      }}
    >
      <Pressable
        style={{
          flex: 1,
          position: 'absolute',
          left: 0,
          right: 0,
          top: 0,
          bottom: 0,
          backgroundColor: colors.common.black + convertBase100ToHex(80),
        }}
        onPress={() => {
          onDismiss();
        }}
      />
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <View
          style={{
            backgroundColor: colors.common.white,
            paddingTop: 20,
            padding: 16,
            borderRadius: 16,
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            width: Dimensions.get('screen').width - 40,
          }}
        >
          <View
            style={{
              flexDirection: 'row',
            }}
          >
            <FastImage
              source={{ uri: profilePhoto }}
              style={{
                height: 40,
                width: 40,
                borderRadius: 20,
              }}
            />
            <FastImage
              source={require('@images/common/boost.webp')}
              style={{
                height: 40,
                width: 40,
                left: -8,
                borderWidth: 2,
                borderColor: colors.monoVariants.chillGrey_1,
                borderRadius: 20,
              }}
            />
          </View>
          <View style={{ gap: 8, alignItems: 'center', paddingTop: 24 }}>
            <StyledText
              variant="h3"
              style={{
                color: colors.typography.vampireBlack,
              }}
            >
              Tap Boost now to get started
            </StyledText>
            <StyledText
              variant="b1-m"
              style={{
                color: colors.typography.onyx,
              }}
            >
              You can activate it anytime.
            </StyledText>
          </View>
          <View style={{ width: '100%', paddingTop: 24 }}>
            <PrimaryButton
              icon={<ProfileBoostIcon />}
              label="Boost now"
              size="lg"
              onPress={() => {
                AnalyticsManager.logEvent({
                  eventType: EventEnum.ProfileBoostPopUp,
                  eventName: 'Activate Boost',
                  properties: {
                    source,
                    validityType: 'hour',
                    validityCount: total1DayBoost > 0 ? '24' : '6',
                  },
                });
                boostProfile({});
                onBoostProfile();
                onDismiss();
              }}
            />
          </View>
          <View
            style={{
              flexDirection: 'row',
              gap: 4,
              paddingTop: 12,
              alignItems: 'center',
            }}
          >
            <ClockIcon
              color={colors.greenShades.gShadesGreen_3}
              isWithGradient={false}
              size={14}
            />
            <StyledText
              style={{ color: colors.typography.onyx }}
              variant="b2-mi"
            >
              {endsInHrsInfo}
            </StyledText>
          </View>
        </View>
      </View>
    </View>
  );
};

export default ActivateBoostModal;
