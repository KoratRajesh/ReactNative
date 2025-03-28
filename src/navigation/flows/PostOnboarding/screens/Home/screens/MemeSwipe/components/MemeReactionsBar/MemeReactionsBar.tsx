import { View, Pressable } from 'react-native';
import { Props } from './types';
import styles from './styles';
import AnimatedLottieView from 'lottie-react-native';

const MemeReactionsBar = ({ onLolPress, onMehPress, onRelatePress }: Props) => {
  return (
    <View style={styles.actionBar}>
      <View style={styles.actionButtons}>
        <Pressable style={styles.buttonWrapper} onPress={onMehPress}>
          <AnimatedLottieView
            autoPlay
            cacheComposition={false}
            loop={false}
            source={require('@lottie/meme-swipe/meh.json')}
            style={styles.lottie}
          />
        </Pressable>
        <Pressable style={styles.buttonWrapper} onPress={onRelatePress}>
          <AnimatedLottieView
            autoPlay
            cacheComposition={false}
            loop={false}
            source={require('@lottie/meme-swipe/relate.json')}
            style={styles.lottie}
          />
        </Pressable>
        <Pressable style={styles.buttonWrapper} onPress={onLolPress}>
          <AnimatedLottieView
            autoPlay
            cacheComposition={false}
            loop={false}
            source={require('@lottie/meme-swipe/lol.json')}
            style={styles.lottie}
          />
        </Pressable>
      </View>
    </View>
  );
};

export default MemeReactionsBar;
