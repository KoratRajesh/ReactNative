import { StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { Pressable, View } from 'react-native';

import { Image } from 'expo-image';
import { useFetchInitData, useUserDetailsQuery } from '@hooks';
import { useUserDetailsPercentCompleteWithoutVerification } from '@hooks/userDetails/useUserDetailsPercentComplete';

const EarlyUserCard = ({ onPress }) => {
  const { percentComplete } =
    useUserDetailsPercentCompleteWithoutVerification();
  const { data } = useUserDetailsQuery({});
  const { data: config } = useFetchInitData();
  const COLOR = 'rgba(255, 244, 200, 0.69)';
  console.log(percentComplete);
  return (data?.badges?.length ?? 0) > 0 ? (
    <View
      style={{
        backgroundColor: colors.white,
        padding: 16,
        borderRadius: 12,
        flexDirection: 'row',
        margin: 16,
        alignItems: 'center',
      }}
    >
      <View>
        <StyledText variant="b1-m">Achievements</StyledText>
        <StyledText
          variant="c1-m"
          style={{
            color: colors.onyx,
          }}
        >
          1 badge unlocked
        </StyledText>
      </View>
      <View
        style={{
          flex: 1,
        }}
      />
      <Image
        source={require('@images/user-profile-edit-screen/early-user-badge.webp')}
        style={{
          height: dimensions[10],
          width: dimensions[10],
          resizeMode: 'contain',
        }}
      />
    </View>
  ) : config?.isEarlyUserFlowEnabled ? (
    <View
      style={{
        borderRadius: 20,
        backgroundColor: colors.white,
        padding: 20,
        margin: 20,
        gap: dimensions[2],
      }}
    >
      <View
        style={{
          backgroundColor: COLOR,
          padding: dimensions[2],
          borderRadius: 8,
        }}
      >
        <StyledText variant="b2-b">
          Grab Early User Badge & Enjoy Schmooze Premium Free!
        </StyledText>
        <Image
          source={require('@images/user-profile-edit-screen/crown.webp')}
          style={{
            position: 'absolute',
            right: 0,
            bottom: 0,
            height: dimensions[8],
            width: dimensions[8],
          }}
        />
      </View>
      <StyledText
        variant="c1-m"
        style={{
          color: colors.onyx,
        }}
      >
        All you need to do is...
      </StyledText>
      <View
        style={{
          flexDirection: 'row',
          gap: dimensions[2],
          alignItems: 'center',
        }}
      >
        <Image
          source={
            percentComplete == 100
              ? require('@images/user-profile-edit-screen/step-complete.webp')
              : require('@images/user-profile-edit-screen/step-incomplete.webp')
          }
          style={{
            resizeMode: 'contain',
            height: dimensions[4],
            width: dimensions[4],
          }}
        />
        <StyledText>
          {percentComplete == 100
            ? 'Completed your profile'
            : 'Complete your profile'}
        </StyledText>
      </View>

      {/* <Image
        source={require('@images/user-profile-edit-screen/steps.webp')}
        style={{
          height: 30,
          width: 10,
          resizeMode: 'contain',
          left: 18,
          position: 'absolute',
          bottom: 20,
        }}
      /> */}
      <View
        style={{
          flexDirection: 'row',
          gap: dimensions[2],
          alignItems: 'center',
        }}
      >
        <Image
          source={
            data?.isProfileVerified
              ? require('@images/user-profile-edit-screen/step-complete.webp')
              : require('@images/user-profile-edit-screen/step-incomplete.webp')
          }
          style={{
            resizeMode: 'contain',
            height: dimensions[4],
            width: dimensions[4],
          }}
        />
        <StyledText>
          {data?.isProfileVerified
            ? 'Verified your profile'
            : 'Verify Your Profile'}
        </StyledText>
      </View>
      <View
        style={{
          flexDirection: 'row',
        }}
      >
        <View style={{ flex: 1 }} />
        <Pressable onPress={onPress}>
          <StyledText
            style={{
              color: colors.blueTypo,
            }}
          >
            {`Edit Profile >`}
          </StyledText>
        </Pressable>
      </View>
    </View>
  ) : null;
};

export default EarlyUserCard;
