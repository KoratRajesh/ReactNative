import { BaseButton, ProfileBoostIcon, StyledText } from '@components';
import { Dimensions, Pressable, View } from 'react-native';

import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { useBoostProfileMutation } from '@hooks';
import { useUserDetailsQuery } from '@hooks/userDetails';
import { AnalyticsManager, EventEnum } from '@managers';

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
    select: (data) => data.userMedia[0].photoUrl,
  });

  const { mutate: boostProfile } = useBoostProfileMutation({});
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
            padding: 16,
            borderRadius: 16,
            gap: 16,
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            width: Dimensions.get('screen').width - 40,
          }}
        >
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
              source={require('@images/profile-boost/profile-boost-icon.webp')}
              style={{
                height: 40,
                width: 40,
                left: -8,
                borderWidth: 1.2,
                borderColor: colors.monoVariants.chillGrey_1,
                borderRadius: 20,
              }}
            />
          </View>

          <BaseButton
            icon={<ProfileBoostIcon />}
            label="Boost now"
            size="mdStreach"
            onPress={() => {
              AnalyticsManager.logEvent({
                eventType: EventEnum.ProfileBoostPopUp,
                eventName: 'Activate Boost',
                properties: {
                  source,
                },
              });
              boostProfile({});
              onBoostProfile();
              onDismiss();
            }}
          />

          <StyledText>⌛ Ends in 1hr from the activation</StyledText>
        </View>
      </View>
    </View>
  );
};

export default ActivateBoostModal;
