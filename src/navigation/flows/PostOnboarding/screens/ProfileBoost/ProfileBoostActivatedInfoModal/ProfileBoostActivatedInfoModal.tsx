import { Dimensions, Pressable, View } from 'react-native';
import { useProfileBoostQuery, useUserDetailsQuery } from '@hooks';

import FastImage from '@d11/react-native-fast-image';
import { StyledText } from '@components';
import { colors } from '@foundation';
import { convertBase100ToHex } from '@utils';

const ProfileBoostActivatedInfoModal = ({
  onDismiss,
}: {
  onDismiss: () => void;
}) => {
  const { data: profilePhoto } = useUserDetailsQuery({
    select: (data) => data.userMedia[0].photoUrl,
  });
  const { data: profileBoostData } = useProfileBoostQuery({});

  const timeLeft =
    (profileBoostData && profileBoostData.profileBoostEndTs - Date.now()) ?? 0;
  const timeLeftInMinutes = Math.floor(timeLeft / 1000 / 60);
  return (
    <Pressable
      style={{
        backgroundColor: colors.common.black + convertBase100ToHex(60),
        flex: 1,
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
      }}
      onPress={() => {
        onDismiss();
      }}
    >
      <View
        style={{
          flex: 1,
          justifyContent: 'center',
          alignItems: 'center',
          flexDirection: 'column',
        }}
      >
        <View
          style={{
            width: Dimensions.get('screen').width - 40,
            alignSelf: 'center',
            gap: 16,
            flexDirection: 'column',
            borderRadius: 16,
            backgroundColor: colors.common.white,
            alignContent: 'center',
            alignItems: 'center',
            paddingBottom: 20,
            // overflow: 'hidden',
          }}
        >
          <FastImage
            source={require('@images/profile-boost/boost-cloud.webp')}
            style={{
              aspectRatio: 3750 / 1500,
              width: '100%',
              overflow: 'hidden',
              borderTopLeftRadius: 16,
              borderTopRightRadius: 16,
            }}
          />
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
                borderWidth: 1.2,
                borderRadius: 20,
                left: -8,
                borderColor: colors.primary.blueShadesBlue_0,
              }}
            />
          </View>
          <StyledText variant="h3">Profile boost activated</StyledText>
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 4,
              borderColor: colors.divider.dividerGreenDiv,
              borderWidth: 1.2,
              backgroundColor: colors.greenShades.gShadesGreen_10,
              borderRadius: 20,
              paddingHorizontal: 8,
              paddingVertical: 4,
            }}
          >
            <StyledText
              style={{
                color: colors.greenShades.gShadesGreen_3,
              }}
            >
              ⌛ {timeLeftInMinutes}m
            </StyledText>
          </View>
          <View
            style={{
              height: 1.2,
              width: Dimensions.get('screen').width - 80,
              backgroundColor: colors.divider.dividerWhiteDiv,
              paddingHorizontal: 20,
              marginVertical: 12,
            }}
          />
          <StyledText
            variant="h4"
            style={{
              textAlign: 'left',
              width: '100%',
              paddingLeft: 20,
            }}
          >
            For better result:
          </StyledText>
          <ShortcutProfileTipsCard
            description="Swipe memes and react to more profiles after activating boost."
            image={require('@images/profile-boost/boost-swipe-meme.webp')}
          />
          <ShortcutProfileTipsCard
            description="Verified profile helps build trust for future matches."
            image={require('@images/profile-boost/boost-verification.webp')}
          />
          <FastImage
            source={require('@images/profile-boost/boost-rocket.webp')}
            style={{
              position: 'absolute',
              height: 128,
              width: 80,
              alignSelf: 'center',
              top: -52,
            }}
          />
        </View>
      </View>
    </Pressable>
  );
};

export const ShortcutProfileTipsCard = ({ image, description }) => {
  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: colors.primary.blueShadesBlue_10,
        borderRadius: 12,
        padding: 8,
        gap: 12,
        alignItems: 'center',
        marginHorizontal: 20,
      }}
    >
      <FastImage
        source={image}
        style={{
          height: 20,
          width: 20,
        }}
      />
      <StyledText
        variant="b2-m"
        style={{
          flex: 1,
          color: colors.typography.onyx,
        }}
      >
        {description}
      </StyledText>
    </View>
  );
};

export default ProfileBoostActivatedInfoModal;
