import { AnalyticsManager, EventEnum } from '@managers';
import { Animated, PanResponder, Pressable, View } from 'react-native';
import { QueryKeyGenerator, convertBase100ToHex } from '@utils';
import { useEffect, useRef, useState } from 'react';
import { useInsightSnackbarQuery, usePaginatedMemeInsightsQuery } from '@hooks';

import FastImage from 'react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Props } from './types';
import { StyledText } from '@components';
import { colors } from '@foundation';
import styles from './styles';
import { useQueryClient } from '@providers';

const NewInsightSnackbar = ({ openFullScreen }: Props) => {
  const animatedValue = useRef(new Animated.Value(0)).current;
  const [isInsightSnackbarVisible, setIsInsightSnackbarVisible] =
    useState(false);

  const { data } = useInsightSnackbarQuery();
  const queryClient = useQueryClient();

  const { data: insightsCard } = usePaginatedMemeInsightsQuery({
    insights_type: 'ALL',
    enabled: true,
  });
  const allInsights =
    insightsCard?.pages?.flatMap((page) => page.insights.all) ?? [];

  const routeAndHideSnackbar = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MemeInsightSnackbar,
      eventName: 'Pressed',
    });
    setIsInsightSnackbarVisible(false);
    queryClient.setQueryData(QueryKeyGenerator.InsightSnackbar(), () => {
      return {
        showSnackbar: false,
      };
    });
    openFullScreen();
  };

  useEffect(() => {
    setIsInsightSnackbarVisible(data?.showSnackbar ?? false);
  }, [data]);

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gestureState) => {
        // if (gestureState.dy > 0) {
        // animatedValue.setValue(gestureState.dy);
        // }
        if (gestureState.dy < 0) {
          queryClient.setQueryData(QueryKeyGenerator.InsightSnackbar(), () => {
            return {
              showSnackbar: false,
            };
          });
        }
      },
      onPanResponderRelease: () => {
        // console.log(gestureState.dy);
        // if (gestureState.dy > 150) {
        //   AnalyticsManager.logEvent({
        //     eventType: EventEnum.MemeInsightSnackbar,
        //     eventName: 'Pulled',
        //   });
        //   setIsInsightSnackbarVisible(false);
        //   queryClient.setQueryData(QueryKeyGenerator.InsightSnackbar(), () => {
        //     return {
        //       showSnackbar: false,
        //     };
        //   });
        //   openFullScreen();
        //   Animated.timing(animatedValue, {
        //     toValue: 0,
        //     duration: 300,
        //     useNativeDriver: false,
        //   }).start();
        // } else {
        //   Animated.timing(animatedValue, {
        //     toValue: 0,
        //     duration: 300,
        //     useNativeDriver: false,
        //   }).start();
        // }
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

  if (!insightsCard || allInsights.length === 0 || !isInsightSnackbarVisible)
    return null;

  return (
    <Pressable style={[styles.container, { top: 0 }]}>
      {/* Background Overlay for Top Portion */}
      <Animated.View
        style={[styles.background, { opacity: backgroundOpacity }]}
      />
      <View style={styles.bottomLine} />

      {/* Draggable Sheet */}
      <Pressable onPress={routeAndHideSnackbar}>
        <Animated.View
          {...panResponder.panHandlers}
          style={[styles.sheet, { transform: [{ translateY }] }]}
        >
          <LinearGradient
            colors={insightsCard[0].gradient}
            style={styles.continWrapper}
          >
            <Pressable onPress={routeAndHideSnackbar}>
              <FastImage
                resizeMode="contain"
                source={{ uri: insightsCard[0].graphic }}
                style={styles.snacbarImage}
              />
            </Pressable>
            <Pressable style={{ gap: 4 }} onPress={routeAndHideSnackbar}>
              <StyledText
                style={{ color: colors.background.tidalGreen }}
                variant="b2-m"
              >
                New Schmooze insight unlocked!
              </StyledText>
              <StyledText
                style={{ color: colors.background.white }}
                variant="b2"
              >
                Based on your latest swipes, see now
              </StyledText>
            </Pressable>
          </LinearGradient>
          <View
            style={{
              height: 6,
              width: 44,
              backgroundColor: colors.common.white + convertBase100ToHex(16),
              borderRadius: 20,
            }}
          />
        </Animated.View>
      </Pressable>
    </Pressable>
  );
};

export default NewInsightSnackbar;
