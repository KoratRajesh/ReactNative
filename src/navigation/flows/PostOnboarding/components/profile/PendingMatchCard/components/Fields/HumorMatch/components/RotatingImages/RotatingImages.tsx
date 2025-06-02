import { styles } from './styles';
import { useCallback, useEffect, useMemo } from 'react';
import { Animated, View } from 'react-native';
import { Easing } from 'react-native-reanimated';
import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';
const oliveGreen = '#B7C788';
const RotatingImages = ({ selfPhoto, matchPhoto, variant }: Props) => {
  const rotateValueHolder = useMemo(() => new Animated.Value(0), []);
  const blueBorder = '#4190AB';
  const startImageRotateFunction = useCallback(() => {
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
      <FastImage
        source={{
          uri: selfPhoto,
        }}
        style={[
          styles.image,
          {
            transform: [{ rotate: '-12deg' }],
            borderColor: variant == 'green' ? oliveGreen : blueBorder,
          },
        ]}
      />
      <FastImage
        source={{
          uri: matchPhoto,
        }}
        style={[
          styles.image,
          {
            position: 'relative',
            right: 20,
            borderColor: variant == 'green' ? oliveGreen : blueBorder,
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
