import { StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { Pressable, View } from 'react-native';

import FastImage from 'react-native-fast-image';
import { useFetchInitData, useUserDetailsQuery } from '@hooks';
import { useUserDetailsPercentCompleteWithoutVerification } from '@hooks/userDetails/useUserDetailsPercentComplete';
import { Line, Svg } from 'react-native-svg';

const EarlyUserCard = ({ onPress }) => {
  const { percentComplete } =
    useUserDetailsPercentCompleteWithoutVerification();
  const { data } = useUserDetailsQuery({});

  const { data: config } = useFetchInitData();

  const COLOR = 'rgba(255, 244, 200, 0.69)';

  return (data?.badges?.length ?? 0) > 0 ? (
    <View
      style={{
        backgroundColor: colors._newColors.common.white,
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
            color: colors._newColors.typography.onyx,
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
      <FastImage
        resizeMode="contain"
        source={require('@images/user-profile-edit-screen/early-user-badge.webp')}
        style={{
          height: dimensions[10],
          width: dimensions[10],
        }}
      />
    </View>
  ) : config?.isEarlyUserFlowEnabled ? (
    <Pressable
      style={{
        borderRadius: 20,
        backgroundColor: colors._newColors.common.white,
        padding: 20,
        margin: 20,
        gap: dimensions[4.5],
      }}
      onPress={onPress}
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
        <FastImage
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
        variant="b2-m"
        style={{
          color: colors._newColors.typography.onyx,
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
        <FastImage
          resizeMode="contain"
          source={
            percentComplete == 100
              ? require('@images/user-profile-edit-screen/step-complete.webp')
              : require('@images/user-profile-edit-screen/step-incomplete.webp')
          }
          style={{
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
      <Svg
        height={44}
        width={10}
        style={{
          alignSelf: 'center',
          position: 'absolute',
          left: 20,
          bottom: 50,
        }}
      >
        <Line
          stroke={colors._newColors.monoVariants.chillGrey_3}
          strokeDasharray="5, 5"
          strokeWidth={5}
          x1={10}
          x2={10}
          y1={0}
          y2={30}
        />
      </Svg>
      <View
        style={{
          flexDirection: 'row',
          gap: dimensions[2],
          alignItems: 'center',
        }}
      >
        <FastImage
          resizeMode="contain"
          source={
            data?.isProfileVerified
              ? require('@images/user-profile-edit-screen/step-complete.webp')
              : require('@images/user-profile-edit-screen/step-incomplete.webp')
          }
          style={{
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
              color: colors._newColors.primary.yaleBlue,
            }}
          >
            {`Edit Profile >`}
          </StyledText>
        </Pressable>
      </View>
    </Pressable>
  ) : null;
};

export default EarlyUserCard;
