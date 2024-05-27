import { OutlinedText, StyledText } from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import FastImage from 'react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import AnimatedLottieView from 'lottie-react-native';
import { Pressable, View } from 'react-native';
import type { Props } from './types';

const EarlyUserBadgeModal = ({ onPressClose }: Props) => {
  return (
    <Pressable
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: colors.black + convertBase100ToHex(80),
        padding: 20,
      }}
      onPress={() => {
        onPressClose();
      }}
    >
      <View
        style={{
          backgroundColor: colors.white,

          width: '100%',

          borderRadius: borderRadii['lg'],
        }}
      >
        <FastImage
          source={require('@images/user-profile-edit-screen/rays.webp')}
          style={{
            height: 200,
            width: '100%',
            position: 'absolute',
          }}
        />
        <View
          style={{
            width: '100%',
            gap: dimensions[2],
            padding: 20,
            alignItems: 'center',
          }}
        >
          <OutlinedText
            style={{
              marginTop: 70,
            }}
          >
            Congrats!
          </OutlinedText>
          <StyledText
            variant="h4"
            style={{
              textAlign: 'center',
            }}
          >{`Here's your badge, your matches can see it`}</StyledText>
          <View
            style={{
              borderColor: colors.flashWhiteExtraLight,
              borderStyle: 'dashed',
              borderWidth: 1,
              width: '100%',
              // height: 4,
              borderRadius: 1,

              // borderBottomWidth:0,
            }}
          />
          <View
            style={{
              width: '100%',
              borderRadius: 12,
            }}
          >
            <LinearGradient
              colors={['rgba(10, 87, 92, 1)', 'rgba(3, 32, 34, 1)']}
              style={{
                padding: 16,
                borderRadius: 12,
                flexDirection: 'row',
                gap: 8,
              }}
            >
              <FastImage
                source={require('@images/user-profile-edit-screen/premium-logo.webp')}
                style={{
                  height: 40,
                  width: 40,
                }}
              />
              <StyledText
                // eslint-disable-next-line react-native/no-color-literals
                style={{
                  color: '#F5FFD6',
                  flex: 1,
                  flexWrap: 'wrap',
                }}
              >{`You can now enjoy Schmooze Premium for free!`}</StyledText>
            </LinearGradient>
          </View>
          <StyledText
            variant="c1-m"
            style={{
              textAlign: 'center',
              color: colors.onyx,
            }}
          >
            👉️ Active from the day of launch
          </StyledText>
          <FastImage
            resizeMode="contain"
            source={require('@images/user-profile-edit-screen/early-user-badge.webp')}
            style={{
              height: 108,
              width: 108,
              position: 'absolute',

              top: -40,
            }}
          />
        </View>
      </View>
      <AnimatedLottieView
        autoPlay
        cacheComposition={false}
        source={require('@lottie/pre-launch/badge-celebration.json')}
        style={{
          position: 'absolute',
          height: 300,
          width: '100%',
        }}
      />
    </Pressable>
  );
};

export default EarlyUserBadgeModal;
