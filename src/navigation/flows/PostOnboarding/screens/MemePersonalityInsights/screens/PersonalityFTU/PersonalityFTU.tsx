import { BaseButton, ScreenFrame, StyledText } from '@components';
import { Animated, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import styles from './styles';
import { ItsMeOrNotButtons, UserPhotoNAppLogoRow } from '../../components';
import { useEffect, useRef, useState } from 'react';
import { dimensions } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { Props } from './types';

const PersonalityFTU = ({ navigation }: Props) => {
  const { bottom } = useSafeAreaInsets();
  const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[8]) };

  // Animation values
  const translateContent = useRef(new Animated.Value(50)).current;
  const translateInfo = useRef(new Animated.Value(50)).current;
  const opacityInfo = useRef(new Animated.Value(0)).current;
  const translateFooter = useRef(new Animated.Value(50)).current;
  const opacityFooter = useRef(new Animated.Value(0)).current;
  const [showOtherInfo, setShowOtherInfo] = useState(false);

  const runAnimation = (
    animatedValues: Animated.Value[],
    toValue: number,
    duration: number
  ) => {
    return animatedValues.map((value) =>
      Animated.timing(value, {
        toValue,
        duration,
        useNativeDriver: true,
      })
    );
  };

  useEffect(() => {
    const timeout = setTimeout(() => {
      setShowOtherInfo(true);
      Animated.parallel([
        ...runAnimation(
          [translateContent, translateInfo, translateFooter],
          0,
          500
        ),
        ...runAnimation([opacityInfo, opacityFooter], 1, 500),
      ]).start();
    }, 2000);
    return () => {
      clearTimeout(timeout);
    };
  }, [
    opacityFooter,
    opacityInfo,
    translateFooter,
    translateInfo,
    translateContent,
  ]);

  const onTapRevealInsight = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.navigate('MemePersonalityInsights', {
      screen: 'FirstPersonalityInsights',
    });
  };

  const onTapNotMe = () => {};
  const onTapThatsMe = () => {};

  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        {/* Background Image */}
        <FastImage
          source={require('@images/meme-personality-insights/pi_screen_bg.webp')}
          style={styles.bgImage}
        />

        {/* Content Section */}
        <Animated.View
          style={{
            transform: [{ translateY: translateContent }],
            zIndex: 1,
          }}
        >
          <View style={styles.contentWrapper}>
            <View style={styles.insideWrapper}>
              <FastImage
                resizeMode="contain"
                source={require('@images/meme-personality-insights/pi_title.webp')}
                style={styles.titleImage}
              />
              <UserPhotoNAppLogoRow />
              <StyledText style={styles.title} variant="b-ultra">
                Schmooze learned a little bit about you, wanna find out?
              </StyledText>
            </View>

            {/* Conditional Rendering of Animated Info Section */}
            {showOtherInfo ? (
              <Animated.View
                style={{
                  transform: [{ translateY: translateInfo }],
                  opacity: opacityInfo,
                  zIndex: 1,
                }}
              >
                <View style={styles.information}>
                  <StyledText style={styles.infoText} variant="b1-m">
                    You can validate the insight by clicking
                  </StyledText>
                  <View style={styles.buttonsWrapper}>
                    <ItsMeOrNotButtons
                      onTapNotMe={onTapNotMe}
                      onTapThatsMe={onTapThatsMe}
                    />
                  </View>
                </View>
              </Animated.View>
            ) : null}
          </View>
        </Animated.View>

        {/* Footer Section */}
        <View style={[styles.footer, buttonWrapperStyle]}>
          <Animated.View
            style={{
              transform: [{ translateY: translateFooter }],
              opacity: opacityFooter,
              zIndex: 0,
            }}
          >
            <BaseButton label={'Reveal insight'} onPress={onTapRevealInsight} />
          </Animated.View>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default PersonalityFTU;
