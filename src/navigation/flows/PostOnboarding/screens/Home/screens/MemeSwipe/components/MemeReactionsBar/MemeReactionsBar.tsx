import { View, Pressable } from 'react-native';
import { Props } from './types';
import styles from './styles';
import AnimatedLottieView from 'lottie-react-native';
import { useEffect, useRef } from 'react';

const MemeReactionsBar = ({ onLolPress, onMehPress, onRelatePress }: Props) => {
  const lottieRef = useRef<AnimatedLottieView>(null);

  useEffect(() => {
    lottieRef.current?.play(0, 46);
  }, []);

  return (
    <View style={styles.actionBar}>
      <View style={styles.actionButtons}>
        <Pressable style={styles.buttonWrapper} onPress={onMehPress}>
          <AnimatedLottieView
            ref={lottieRef}
            autoPlay
            cacheComposition={false}
            loop={false}
            source={require('@lottie/meme-swipe/meh.json')}
            speed={0.5}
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
