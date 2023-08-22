import { styles } from './styles';
import { useCallback, useEffect, useMemo } from 'react';
import { Animated, View } from 'react-native';
import { Easing } from 'react-native-reanimated';
import { Image } from 'expo-image';
import { Props } from './types';
import { colors } from '@foundation';
const RotatingImages = ({ selfPhoto, matchPhoto, variant }: Props) => {
  const rotateValueHolder = useMemo(() => new Animated.Value(0), []);
  const blueBorder = '#4190AB';
  const startImageRotateFunction = useCallback(() => {
    console.log('reach here 1');
    rotateValueHolder.setValue(0);
    Animated.timing(rotateValueHolder, {
      toValue: 1,
      duration: 500,
      easing: Easing.linear,
      useNativeDriver: false,
    }).start();
  }, [rotateValueHolder]);

  useEffect(() => {
    startImageRotateFunction();
  }, [startImageRotateFunction]);

  return (
    <View style={{ flexDirection: 'row' }}>
      <Image
        source={{
          uri: selfPhoto,
        }}
        style={[
          styles.image,
          {
            transform: [{ rotate: '-12deg' }],
            borderColor: variant == 'green' ? colors.oliveGreen : blueBorder,
          },
        ]}
      />
      <Image
        source={{
          uri: matchPhoto,
        }}
        style={[
          styles.image,
          {
            position: 'relative',
            right: 20,
            borderColor: variant == 'green' ? colors.oliveGreen : blueBorder,
          },
          {
            transform: [{ rotate: '12deg' }],
          },
        ]}
      />
    </View>
  );
};

export default RotatingImages;
//
//
