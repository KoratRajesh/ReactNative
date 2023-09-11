import { StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { useMatchSuggestionsQuery } from '@hooks';
import { convertBase100ToHex, getAge } from '@utils';
import FastImage from 'react-native-fast-image';
import AnimatedLottieView from 'lottie-react-native';
import {
  Dimensions,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { HeartIcon } from '../../screens/Home/components';

const SchmoozedYouIntroduction = ({ onPressSchmoozeTab }) => {
  const { data } = useMatchSuggestionsQuery({
    select: (data) => data.schmoozedYouMatchList,
  });

  const { bottom } = useSafeAreaInsets();

  if (!data || data.length <= 0) {
    return <View />;
  }

  return (
    <View style={styles.wrapper}>
      <View style={styles.innerWrapper}>
        <StyledText
          variant="h3"
          style={{
            color: colors.tfBlue,
            alignSelf: 'center',
          }}
        >
          Someone schmoozed you
        </StyledText>
        <FastImage
          resizeMode="contain"
          source={require('@images/interventions/bg-rim.webp')}
          style={{
            flex: 1,
            aspectRatio: 1,

            justifyContent: 'center',
          }}
        />
        <View
          style={{
            alignSelf: 'center',
            backgroundColor: colors.tidalGreen,
            height: 220,
            width: 199,
            position: 'absolute',
            top: 57 + (Dimensions.get('screen').width - 40) / 2 - 124,
            borderRadius: 12,
            paddingHorizontal: 12,
            paddingVertical: 12,
            gap: dimensions[2],
          }}
        >
          <FastImage
            source={{
              uri: data[0].otherUserProfile.userMedia[0].photoUrl,
            }}
            style={{
              aspectRatio: 1,
              borderRadius: 8,
            }}
          />
          <StyledText variant="b2-m">
            {data[0].otherUserProfile.firstName},{' '}
            {getAge(new Date(data[0].otherUserProfile.dob))}
          </StyledText>
        </View>
        {/* </Image> */}
        <View style={styles.divider} />
        <StyledText
          variant="b2-m"
          style={{
            textAlign: 'center',
          }}
        >
          Click Likes tab & respond to first match to continue
        </StyledText>
      </View>
      <AnimatedLottieView
        autoPlay
        source={require('@lottie/common/pulse-wave.json')}
        style={{
          height: 80,
          width: 80,
          position: 'absolute',
          alignSelf: 'center',
          bottom: Platform.select({
            android: -2,
            ios: 6,
          }),
        }}
      />
      <FastImage
        source={require('@images/interventions/tooltip.webp')}
        style={{
          height: 20,
          width: 20,
          position: 'absolute',
          bottom: 66,
          alignSelf: 'center',
        }}
      />
      <Pressable
        style={{
          position: 'absolute',
          alignSelf: 'center',

          bottom: Math.max(
            0,
            Math.max(
              bottom,
              Platform.select({
                android: dimensions[6],
                ios: dimensions[8],
                default: dimensions[6],
              })
            ) - 4
          ),
        }}
        onPress={onPressSchmoozeTab}
      >
        <HeartIcon isActive={false} />
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  divider: {
    backgroundColor: colors.blueL3,
    // borderStyle: 'dotted',
    height: 1.2,
    marginTop: 8,
    width: '100%',
  },
  innerWrapper: {
    alignSelf: 'center',
    backgroundColor: colors.white,
    borderRadius: 12,

    bottom: 80,
    gap: dimensions[5],
    paddingHorizontal: 20,
    paddingVertical: 20,
    position: 'absolute',
    width: Dimensions.get('screen').width - 40,
  },
  wrapper: {
    backgroundColor: colors.black + convertBase100ToHex(70),
    height: '100%',
    width: '100%',
  },
});

export default SchmoozedYouIntroduction;
