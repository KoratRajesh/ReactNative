import { View, Pressable } from 'react-native';
import { Props } from './types';
import styles from './styles';
import FastImage from '@d11/react-native-fast-image';

const MemeReactionsBar = ({ onLolPress, onMehPress, onRelatePress }: Props) => {
  return (
    <View style={styles.actionBar}>
      <View style={styles.actionButtons}>
        <Pressable style={styles.buttonWrapper} onPress={onMehPress}>
          <FastImage
            resizeMode="contain"
            source={require('@assets/images/meme-swipe-screen/dislike.webp')}
            style={styles.icon}
          />
        </Pressable>
        <Pressable style={styles.buttonWrapper} onPress={onRelatePress}>
          <FastImage
            resizeMode="contain"
            source={require('@assets/images/meme-swipe-screen/love-it.webp')}
            style={styles.icon}
          />
        </Pressable>
        <Pressable style={styles.buttonWrapper} onPress={onLolPress}>
          <FastImage
            resizeMode="contain"
            source={require('@assets/images/meme-swipe-screen/like.webp')}
            style={styles.icon}
          />
        </Pressable>
      </View>
    </View>
  );
};

export default MemeReactionsBar;
