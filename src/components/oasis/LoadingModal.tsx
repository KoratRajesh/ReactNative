import { colors } from '@foundation';
import { convertBase100ToHex } from '@utils';
import AnimatedLottieView from 'lottie-react-native';
import { Pressable } from 'react-native';

const LoadingModal = () => {
  return (
    <Pressable
      style={{
        height: '100%',
        width: '100%',
        backgroundColor: colors.black + convertBase100ToHex(80),
        flexDirection: 'column',
        alignContent: 'center',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <AnimatedLottieView
        autoPlay
        loop
        source={require('@lottie/common/loader.json')}
        style={{
          height: 80,
          width: 80,
          alignSelf: 'center',
        }}
      />
    </Pressable>
  );
};

export default LoadingModal;
