import { StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { colors, dimensions } from '@foundation';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef } from 'react';
import { Animated, Platform, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Polygon } from 'react-native-svg';
import { MatchLocationCard } from '../../../Preferences/components/Settings/components';
import styles from './styles';
import { Props } from './types';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

const TravelPassIntroModal = ({ onClose, onPressMatchLocation }: Props) => {
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const { top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingTop: Platform.select({
      ios: Math.max(top, dimensions[12]),
      android: Math.max(top, dimensions[14] + 2),
    }),
  };

  useEffect(() => {
    setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }, 0);
  }, [fadeAnim]);

  useEffect(() => {
    const timeoutReveal = setTimeout(() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }, 300);
    return () => {
      clearTimeout(timeoutReveal);
    };
  }, []);

  const nudgeopacity = useRef(new Animated.Value(0)).current;
  const nudgetranslation = useRef(new Animated.Value(20)).current;
  useEffect(() => {
    setTimeout(() => {
      Animated.parallel([
        Animated.timing(nudgeopacity, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.spring(nudgetranslation, {
          toValue: 0,
          useNativeDriver: true,
          damping: 12,
          stiffness: 100,
        }),
      ]).start();
    }, 1000);
  }, [nudgeopacity, nudgetranslation]);
  return (
    <Pressable style={[styles.wrapper, wrapperStyle]} onPress={onClose}>
      <AnimatedPressable style={styles.bgWrapper} onPress={onClose} />
      <Animated.View style={[styles.insideWrap, { opacity: fadeAnim }]}>
        <MatchLocationCard
          isBorderVisible
          onPress={() => {
            onClose?.();
            onPressMatchLocation?.();
          }}
        />
        <Animated.View
          style={{
            opacity: nudgeopacity,
            transform: [{ translateY: nudgetranslation }],
          }}
        >
          <View style={styles.tooltipIcon}>{<TriangleTip />}</View>
          <View style={styles.progressInfoView}>
            <LinearGradient
              colors={['#FFFFFF', '#FAFFEB']}
              style={styles.gradient}
            />
            <FastImage
              resizeMode="contain"
              source={require('@assets/images/match-location/travel-pass-green.webp')}
              style={styles.travelPassIcon}
            />
            <View style={styles.progressInfoText}>
              <StyledText
                style={{
                  color: colors.primary.blueShadesBlue_3,
                  textAlign: 'center',
                }}
              >
                Introducing Travel Pass
              </StyledText>
              <StyledText style={{ textAlign: 'center' }} variant="b2-m">
                Match beyond your current city & explore new profiles with
                Travel Pass
              </StyledText>
            </View>
          </View>
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
};

const TriangleTip = () => (
  <Svg height={14} viewBox="0 0 24 14" width={24}>
    <Polygon fill={colors.background.white} points="0,14 12,0 24,14" />
  </Svg>
);

export default TravelPassIntroModal;
