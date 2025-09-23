import LottieView from 'lottie-react-native';
import { View } from 'react-native';

const ProfileBoostActivationScreen = ({
  onAnimationFinish,
}: {
  onAnimationFinish: () => void;
}) => {
  return (
    <View style={{ flex: 1 }}>
      <LottieView
        autoPlay
        cacheComposition={false}
        loop={false}
        source={require('@lottie/profile-boost/flying-rocket.json')}
        style={{
          width: '100%',
          height: '100%',
        }}
        onAnimationFinish={() => {
          onAnimationFinish();
        }}
      />
    </View>
  );
};

export default ProfileBoostActivationScreen;
