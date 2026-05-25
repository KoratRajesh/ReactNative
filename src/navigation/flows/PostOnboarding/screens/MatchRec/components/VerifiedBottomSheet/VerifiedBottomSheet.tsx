import { BaseButton, Show, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors, dimensions } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import AnimatedLottieView from 'lottie-react-native';
import { View } from 'react-native';
import styles from './styles';
const VerifiedBottomSheet = ({ onPressVerify }) => {
  const { data: user } = useUserDetailsQuery();

  return (
    <View style={styles.wrapper}>
      <AnimatedLottieView
        autoPlay
        cacheComposition
        loop
        source={
          user?.gender === 'Non-Binary'
            ? require('@lottie/profile-verification/lgbt-verified.json')
            : require('@lottie/profile-verification/get-verified.json')
        }
        style={{
          height: dimensions[20],
          width: dimensions[20],
        }}
      />
      <StyledText variant="h3">This is a verified profile</StyledText>
      <StyledText
        style={{
          textAlign: 'center',
          color: colors.typography.onyx,
        }}
      >
        We have confirmed that this profile is of a real person. This keeps
        Schmooze safe and honest
      </StyledText>
      <Show when={!user?.isProfileVerified}>
        <FastImage
          resizeMode="contain"
          source={require('@images/interventions/verified-meme.webp')}
          style={{
            width: '60%',
            aspectRatio: 1,
            borderRadius: borderRadii['sm'],
          }}
        />
      </Show>
      <Show when={!user?.isProfileVerified}>
        <View style={styles.verifyTileWrapper}>
          <View style={styles.verifyIconWrapper}>
            <FastImage
              source={require('@images/profile-verification-screen/verified-icon.webp')}
              style={{
                alignSelf: 'center',

                height: dimensions[5],
                width: dimensions[5],
              }}
            />
          </View>
          <StyledText
            variant="b2-m"
            style={{
              flex: 1,
              flexWrap: 'wrap',
            }}
          >
            {`Get your profile verified and be shown to other verified profiles`}
          </StyledText>
        </View>
      </Show>
      <Show when={!user?.isProfileVerified}>
        <View
          style={{
            width: '100%',
          }}
        >
          <BaseButton label="Verify" size="lg" onPress={onPressVerify} />
        </View>
      </Show>
    </View>
  );
};

export default VerifiedBottomSheet;
