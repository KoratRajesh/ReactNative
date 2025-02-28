import { useRef } from 'react';
import { View, Animated, PanResponder } from 'react-native';
import { Props } from './types';
import styles from './styles';
import { StyledText } from '@components';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from 'react-native-fast-image';
import { colors } from '@foundation';

const NewInsiteSnackbar = ({ openFullScreen }: Props) => {
  const animatedValue = useRef(new Animated.Value(0)).current;

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dy > 0) {
          animatedValue.setValue(gestureState.dy);
        }
      },
      onPanResponderRelease: (_, gestureState) => {
        if (gestureState.dy > 150) {
          openFullScreen();
          Animated.timing(animatedValue, {
            toValue: 0,
            duration: 300,
            useNativeDriver: false,
          }).start();
        } else {
          Animated.timing(animatedValue, {
            toValue: 0,
            duration: 300,
            useNativeDriver: false,
          }).start();
        }
      },
    })
  ).current;

  // Interpolate translateY for the sheet position
  const translateY = animatedValue.interpolate({
    inputRange: [0, 100],
    outputRange: [0, 100],
    extrapolate: 'clamp',
  });

  // Interpolate background opacity
  const backgroundOpacity = animatedValue.interpolate({
    inputRange: [0, 100],
    outputRange: [0, 100],
    extrapolate: 'clamp',
  });

  return (
    <View style={styles.container}>
      {/* Background Overlay for Top Portion */}
      <Animated.View
        style={[styles.background, { opacity: backgroundOpacity }]}
      />
      <View style={styles.bottomLine} />

      {/* Draggable Sheet */}
      <Animated.View
        {...panResponder.panHandlers}
        style={[styles.sheet, { transform: [{ translateY }] }]}
      >
        <LinearGradient
          colors={['#273A47', '#6B6B6B']}
          style={styles.continWrapper}
        >
          <FastImage
            source={require('@images/meme-personality-insights/g3.webp')}
            style={styles.snacbarImage}
          />
          <View style={{ gap: 4 }}>
            <StyledText
              style={{ color: colors.background.tidalGreen }}
              variant="b2-m"
            >
              New personality insight unlocked!
            </StyledText>
            <StyledText style={{ color: colors.background.white }} variant="b2">
              Based on your latest swipes, see now
            </StyledText>
          </View>
        </LinearGradient>
      </Animated.View>
    </View>
  );
};

export default NewInsiteSnackbar;
