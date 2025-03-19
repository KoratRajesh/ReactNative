import { useEffect } from 'react';
import { View } from 'react-native';
import * as SplashScreen from 'expo-splash-screen';
import styles from './styles';
import AnimatedLottieView from 'lottie-react-native';

const Splash = ({ onAnimationFinish }: { onAnimationFinish: () => void }) => {
  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <View style={styles.container}>
      <AnimatedLottieView
        autoPlay
        cacheComposition={false}
        loop={false}
        source={require('@lottie/common/splash.json')}
        style={styles.lottie}
        onAnimationFinish={onAnimationFinish}
      />
    </View>
  );
};

export default Splash;
