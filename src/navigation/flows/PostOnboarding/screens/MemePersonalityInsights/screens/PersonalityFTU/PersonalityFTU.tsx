import * as Haptics from 'expo-haptics';

import { AnalyticsManager, EventEnum } from '@managers';
import { Animated, View } from 'react-native';
import {
  BaseButton,
  CrossIcon,
  ScreenFrame,
  StyledText,
  TickIcon,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useEffect, useRef } from 'react';

import FastImage from '@d11/react-native-fast-image';
import { Props } from './types';
import { UserPhotoNAppLogoRow } from '../../components';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useQueryClient } from '@providers';
import { QueryKeyGenerator } from '@utils';

const PersonalityFTU = ({ navigation }: Props) => {
  const { bottom } = useSafeAreaInsets();
  const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[8]) };

  // Animation values
  const translateContent = useRef(new Animated.Value(70)).current;
  const translateInfo = useRef(new Animated.Value(50)).current;
  const opacityInfo = useRef(new Animated.Value(0)).current;
  const translateFooter = useRef(new Animated.Value(50)).current;
  const opacityFooter = useRef(new Animated.Value(0)).current;
  const queryClient = useQueryClient();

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
      queryClient.setQueryData(QueryKeyGenerator.FirstInsightGenerated(), true);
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
    queryClient,
  ]);

  const onTapRevealInsight = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    navigation.replace('MemePersonalityInsights', {
      screen: 'FirstPersonalityInsights',
    });
    AnalyticsManager.logEvent({
      eventType: EventEnum.MemeInsightFTUE,
      eventName: 'Reveal insight button',
    });
  };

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
              <StyledText style={styles.title} variant="h2">
                Schmooze learned a little bit about you based on meme swipes,
                wanna find out?
              </StyledText>
            </View>

            {/* Conditional Rendering of Animated Info Section */}
            <Animated.View
              style={{
                transform: [{ translateY: translateInfo }],
                opacity: opacityInfo,
                zIndex: 1,
              }}
            >
              <View style={styles.infoTextWrap}>
                <StyledText style={styles.infoText}>
                  You can validate this insight by clicking{' '}
                </StyledText>

                <CrossIcon
                  color={colors.semantics.cinnamonRedRed_1}
                  size={dimensions[4]}
                />

                <StyledText style={styles.infoText}> or </StyledText>

                <TickIcon
                  color={colors.semantics.aquaGreenGreen_1}
                  size={dimensions[4]}
                />
                <StyledText style={styles.infoText}> buttons</StyledText>
              </View>
            </Animated.View>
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
            <BaseButton
              label={'Reveal personality'}
              onPress={onTapRevealInsight}
            />
          </Animated.View>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default PersonalityFTU;
