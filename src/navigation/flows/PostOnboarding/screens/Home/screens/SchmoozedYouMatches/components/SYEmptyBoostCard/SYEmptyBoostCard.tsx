import { BaseButton, ProfileBoostIcon, StyledText } from '@components';
import { GTMaruFont, borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet, Text, View } from 'react-native';

import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useFetchAvailableItems } from '@hooks/products';
import { useUserDetailsQuery } from '@hooks/userDetails';

const SYEmptyBoostCard = ({ onPressBoost }: { onPressBoost: () => void }) => {
  const { data: userDetails } = useUserDetailsQuery({
    select: (data) => data.userMedia[0].photoUrl,
  });
  const { data: availableItems } = useFetchAvailableItems({
    select: (data) => data.itemsAvailable.boostProfile,
  });
  const boostProfileAvailable = (availableItems ?? 0) > 0;
  return (
    <View
      style={{
        borderRadius: borderRadii['1.5xl'],
        alignSelf: 'center',
        justifyContent: 'center',
        flex: 1,
        width: '100%',

        paddingVertical: dimensions[5],
      }}
    >
      <Text
        style={{
          color: colors.typography.vampireBlack,
          textAlign: 'center',
          fontFamily: GTMaruFont.ItalicBold,
          fontSize: 14,
          lineHeight: 20,
        }}
      >
        Your profile visibility is low; boost it to reach more people.
      </Text>
      <View
        style={{
          width: '100%',
          padding: 20,
        }}
      >
        <LinearGradient
          colors={['#000000', '#020F12', '#021317', '#05323E']}
          locations={[0, 0.6, 0.7, 1]}
          style={{
            width: '100%',
            alignItems: 'center',
            borderRadius: borderRadii['1.5xl'],
            paddingVertical: 20,
          }}
        >
          <View style={styles.frameImageWrap}>
            <FastImage
              resizeMode="contain"
              source={require('@images/match-recommendation-screen/profile-screen-frame.webp')}
              style={styles.profileScreenFrameImage}
            />

            <FastImage
              resizeMode="cover"
              source={{ uri: userDetails }}
              style={styles.profileImage}
            />
            <FastImage
              resizeMode="contain"
              source={require('@images/profile-boost/boost-cloud-dark.webp')}
              style={{
                width: '100%',
                aspectRatio: 14360 / 4440,
                position: 'absolute',
                bottom: 0,
                left: 0,

                right: 0,
              }}
            />
          </View>
          <StyledText
            style={{
              color: colors.common.white,
              marginTop: 100,
              textAlign: 'center',
              marginBottom: 20,
            }}
          >
            Boost to get more Visibility → Likes → Matches
          </StyledText>

          <BaseButton
            icon={<ProfileBoostIcon />}
            label={boostProfileAvailable ? 'Boost now' : 'Get boost'}
            size="md"
            onPress={onPressBoost}
          />
        </LinearGradient>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  frameImageWrap: {
    alignSelf: 'center',
    height: 240,
    top: 60,
    width: '100%',
  },
  profileImage: {
    alignSelf: 'center',
    aspectRatio: 0.75,
    borderTopLeftRadius: borderRadii.xs,
    borderTopRightRadius: borderRadii.xs,
    bottom: 0,
    height: 192,
    position: 'absolute',
  },
  profileScreenFrameImage: {
    height: '100%',
    width: '100%',
  },
});

export default SYEmptyBoostCard;
