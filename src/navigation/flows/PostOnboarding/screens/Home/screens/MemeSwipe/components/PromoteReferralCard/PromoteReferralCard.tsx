import { BaseButton, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';
import { View } from 'react-native';
import FastImage from 'react-native-fast-image';
import CardFrame from '../CardFrame';

const PromoteReferralCard = ({ onPressButton }) => {
  const gradientColors = [
    '#CEE9E6',
    '#D6EDEA',
    '#F8FCFB',
    colors._newColors.common.white,
  ].reverse();

  return (
    <CardFrame extraStyles={{ borderWidth: 0 }}>
      <LinearGradient
        colors={gradientColors}
        locations={[0.25, 0.4, 0.8, 1]}
        style={{
          flex: 1,
          gap: dimensions[4],
          paddingHorizontal: dimensions[5],
          paddingVertical: dimensions[4],
          alignContent: 'center',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <StyledText
          variant="h2"
          style={{
            textAlign: 'center',
          }}
        >
          Get FREE Compliments
        </StyledText>
        <FastImage
          source={require('@images/common/referFriends.webp')}
          style={{ width: 120, height: 112 }}
        />

        <StyledText
          style={{
            textAlign: 'center',
            color: colors._newColors.typography.onyx,
          }}
        >
          Invite 2 friends and get 3 FREE Compliments once they join Schmooze
        </StyledText>
        <View />
        <BaseButton label="Invite friends" size="sm" onPress={onPressButton} />
      </LinearGradient>
      <FastImage
        resizeMode="cover"
        source={require('@images/meme-swipe-screen/compliment-pattern.webp')}
        style={{
          // backgroundColor: colors.red,
          width: '100%',
          position: 'absolute',
          top: 0,

          aspectRatio: 342 / 149,
        }}
      />
    </CardFrame>
  );
};

export default PromoteReferralCard;
