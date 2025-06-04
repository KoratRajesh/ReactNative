import { Animated, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Props } from './types';
import styles from './styles';

const PICompliment = ({ gradient = [], graphic = '' }: Props) => {
  const AnimatedFastImage = Animated.createAnimatedComponent(FastImage);
  return (
    <View style={styles.wrapper}>
      <LinearGradient colors={gradient} style={styles.card}>
        <View style={styles.infoWrap}>
          <AnimatedFastImage
            resizeMode="contain"
            source={{ uri: graphic }}
            style={styles.graphics}
          />
        </View>
      </LinearGradient>
    </View>
  );
};

export default PICompliment;
