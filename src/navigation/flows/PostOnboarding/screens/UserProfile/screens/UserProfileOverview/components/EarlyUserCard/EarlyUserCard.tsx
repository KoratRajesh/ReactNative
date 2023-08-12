import { StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { View } from 'react-native';

import { Image } from 'expo-image';
import { useUserDetailsPercentComplete, useUserDetailsQuery } from '@hooks';

const EarlyUserCard = () => {
  const { percentComplete } = useUserDetailsPercentComplete();
  const { data: verificationComplete } = useUserDetailsQuery({
    select: (data) => data.isProfileVerified,
    notifyOnChangeProps: ['data'],
  });
  const COLOR = 'rgba(255, 244, 200, 0.69)';
  return (
    <View
      style={{
        borderRadius: 20,
        backgroundColor: colors.white,
        padding: 20,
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
            percentComplete > 90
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
          {percentComplete > 90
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
            verificationComplete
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
          {verificationComplete
            ? 'Verified your profile'
            : 'Verify Your Profile'}
        </StyledText>
      </View>
    </View>
  );
};

export default EarlyUserCard;
