import { View, Image, Pressable } from 'react-native';
import styles from './styles';
import { Props } from './types';
import { ForwardIcon, StyledText } from '@components';
import { colors } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';

const CommonMemeStack = ({ images, onTapCommonMeme }: Props) => {
  return (
    <LinearGradient
      colors={['#152D3F', '#194548', '#3F8EA1']}
      end={{ x: 1, y: 0 }}
      locations={[0, 0.5, 1]}
      start={{ x: 0, y: 0 }}
      style={styles.wrapper}
    >
      <Pressable
        style={[styles.insideWrapper, { paddingLeft: images.length * 8 }]}
        onPress={onTapCommonMeme}
      >
        <View
          style={[styles.container, { width: 24 + 8 * (images.length - 1) }]}
        >
          {images.map((uri, index: number) => {
            let rotateDeg = '0deg';
            if (index !== 0) {
              rotateDeg = index % 2 === 0 ? '12deg' : '-12deg';
            }
            return (
              <View
                key={index}
                style={{
                  position: 'relative',
                  left: -8 * index,
                  zIndex: index,
                  transform: [{ rotate: rotateDeg }],
                }}
              >
                <Image source={{ uri }} style={styles.image} />
              </View>
            );
          })}
        </View>
        <StyledText style={styles.memeInCommonText} variant="b2-m">
          Memes in common
        </StyledText>
        <ForwardIcon color={colors.background.tidalGreen} size={12} />
      </Pressable>
    </LinearGradient>
  );
};

export default CommonMemeStack;
