import { dimensions } from '@foundation';
import { AI_PERSONA_THINKING_LOTTIE } from '@navigation/flows/PostOnboarding/screens/ChatMessages/screens/NonCSChatMessagesList/components/Genie/constants';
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
        resizeMode="contain"
        source={{ uri: AI_PERSONA_THINKING_LOTTIE }}
        style={styles.lottieContainer}
      />
    </Animated.View>
  );
});

export default ThinkingLottie;

const styles = StyleSheet.create({
  lottieContainer: {
    height: 44,
    marginBottom: dimensions[3],
    marginLeft: dimensions[4],
    width: 91,
  },
});
