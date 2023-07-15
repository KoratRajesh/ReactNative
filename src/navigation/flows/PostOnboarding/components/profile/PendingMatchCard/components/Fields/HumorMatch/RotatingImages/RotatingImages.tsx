import { styles } from './styles';
import { useCallback, useEffect, useMemo } from 'react';
import { Animated, View } from 'react-native';
import { Easing } from 'react-native-reanimated';
import { Image } from 'expo-image';
import { Props } from './types';
const RotatingImages = ({ selfPhoto, matchPhoto }: Props) => {
  // const x1 = -12;
  // const x2 = 12;
  const rotateValueHolder = useMemo(() => new Animated.Value(0), []);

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

  // const RotateData1 = rotateValueHolder.interpolate({
  //   inputRange: [0, 1],
  //   outputRange: ['0deg', `${x1}deg`],
  // });

  // const RotateData2 = rotateValueHolder.interpolate({
  //   inputRange: [0, 1],
  //   outputRange: ['0deg', `${x2}deg`],
  // });

  return (
    <View style={{ flexDirection: 'row' }}>
      <Image
        style={[styles.image, { transform: [{ rotate: '-12deg' }] }]}
        source={{
          uri: selfPhoto,
        }}
      />
      <Image
        source={{
          uri: matchPhoto,
        }}
        style={[
          styles.image,
          { position: 'relative', right: 20 },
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
