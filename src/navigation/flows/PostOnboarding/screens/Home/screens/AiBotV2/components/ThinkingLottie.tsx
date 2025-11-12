import { dimensions } from '@foundation';
import { AI_THINKING_LOTTIE } from '@navigation/flows/PostOnboarding/screens/ChatMessages/screens/NonCSChatMessagesList/components/Genie/constants';
import AnimatedLottieView from 'lottie-react-native';
import React, { useEffect, useRef } from 'react';
import { Animated, StyleSheet } from 'react-native';
const ThinkingLottie = React.memo(() => {
  const opacity = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    setTimeout(() => {
      Animated.timing(opacity, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }, 300);
  }, [opacity]);
  return (
    <Animated.View style={{ opacity: opacity }}>
      <AnimatedLottieView
        autoPlay
        renderMode="HARDWARE"
        resizeMode="cover"
        source={{ uri: AI_THINKING_LOTTIE }}
        style={styles.lottieContainer}
      />
    </Animated.View>
  );
});

export default ThinkingLottie;

const styles = StyleSheet.create({
  lottieContainer: {
    height: 68 * 1.02,
    marginBottom: dimensions[3],
    width: 176 * 1.02,
  },
});
