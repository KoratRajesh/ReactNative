import {
  View,
  Pressable,
  Easing,
  LayoutAnimation,
  Animated,
} from 'react-native';
import styles from './styles';
import FastImage from '@d11/react-native-fast-image';
import { PlusIcon, StyledText, TickIcon } from '@components';
import { useEffect, useRef, useState } from 'react';
import { Props } from './types';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '@foundation';
import * as Haptics from 'expo-haptics';
import { AnalyticsManager, EventEnum } from '@managers';

const FIXED_HEIGHT = 60;
const S_Width = 120;
const M_Width = 184;
const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const AddInsightInProfileModal = ({
  onTapAdd,
  gradient,
  graphic,
  onClose,
  from,
}: Props) => {
  const AnimatedFastImage = Animated.createAnimatedComponent(FastImage);
  const [imageWidth, setImageWidth] = useState(0);
  const onImageLoad = (event) => {
    const { width, height } = event.nativeEvent;
    const calculatedWidth = (width / height) * FIXED_HEIGHT;
    setImageWidth(calculatedWidth);
  };
  const [isOnTapAdd, setIsOnTapAdd] = useState(false);

  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(100)).current;

  const onTapAddToProfile = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MemeInsightCard,
      eventName: 'Add to profile modal',
      properties: {
        from,
      },
    });
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setIsOnTapAdd(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setTimeout(() => {
      startRotation();
    }, 50);
    setTimeout(() => {
      onTapAdd();
    }, 500);
  };

  const rotation = useRef(new Animated.Value(0)).current;
  const rotateInterpolate = rotation.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '45deg'],
  });
  const startRotation = async () => {
    await new Promise<void>((resolve) => {
      Animated.sequence([
        Animated.timing(rotation, {
          toValue: 1,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(rotation, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(() => {
        resolve();
      });
    });
  };

  const widthAnim = useRef(
    new Animated.Value(isOnTapAdd ? S_Width : M_Width)
  ).current;

  useEffect(() => {
    Animated.timing(widthAnim, {
      toValue: isOnTapAdd ? S_Width : M_Width,
      duration: 250,
      easing: Easing.out(Easing.ease),
      useNativeDriver: false,
    }).start();
  }, [isOnTapAdd, widthAnim]);

  useEffect(() => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0.7,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 400,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start();
  }, [fadeAnim, slideAnim]);

  const closeModal = () => {
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.timing(slideAnim, {
        toValue: 500,
        duration: 250,
        easing: Easing.in(Easing.ease),
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished) onClose();
    });
  };

  return (
    <View style={styles.wrapper}>
      <AnimatedPressable
        style={[
          styles.bgWrapper,
          {
            opacity: fadeAnim,
          },
        ]}
        onPress={closeModal}
      />
      <Animated.View
        style={[
          styles.innerWrapper,
          {
            transform: [{ translateY: slideAnim }],
          },
        ]}
      >
        <LinearGradient colors={gradient} style={styles.gradient} />
        <AnimatedFastImage
          resizeMode="contain"
          source={{ uri: graphic, cache: 'immutable' }}
          style={[
            styles.graphics,
            {
              width: imageWidth,
              transform: [{ rotate: rotateInterpolate }],
            },
          ]}
          onLoad={onImageLoad}
        />
        <StyledText style={styles.infoText}>
          Glad you relate! Show-off your personality to your potential matches!
        </StyledText>
        <AnimatedPressable
          style={[styles.addToProfileWrap, { width: widthAnim }]}
          onPress={onTapAddToProfile}
        >
          {isOnTapAdd ? (
            <TickIcon color={colors.background.tidalGreen} size={18} />
          ) : (
            <PlusIcon color={colors.background.tidalGreen} size={16} />
          )}
          <StyledText style={styles.addToProfileText}>
            {isOnTapAdd ? `Added!` : `Add this to profile`}
          </StyledText>
        </AnimatedPressable>
      </Animated.View>
    </View>
  );
};

export default AddInsightInProfileModal;
