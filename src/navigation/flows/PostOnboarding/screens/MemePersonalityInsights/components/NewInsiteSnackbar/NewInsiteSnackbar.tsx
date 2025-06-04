import { AnalyticsManager, EventEnum } from '@managers';
import { Animated, PanResponder, Pressable, View } from 'react-native';
import { QueryKeyGenerator, convertBase100ToHex } from '@utils';
import { useEffect, useRef, useState } from 'react';
import { useInsightSnackbarQuery, usePaginatedMemeInsightsQuery } from '@hooks';

import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { Props } from './types';
import { StyledText } from '@components';
import { colors } from '@foundation';
import styles from './styles';
import { useQueryClient } from '@providers';

const Y_POSITION = -200;

const NewInsightSnackbar = ({ openFullScreen }: Props) => {
  const translateY = useRef(new Animated.Value(Y_POSITION)).current;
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

  useEffect(() => {
    if (isInsightSnackbarVisible) {
      Animated.timing(translateY, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }).start();
    } else {
      Animated.timing(translateY, {
        toValue: Y_POSITION,
        duration: 500,
        useNativeDriver: true,
      }).start();
    }
  }, [translateY, isInsightSnackbarVisible]);

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gesture) => {
        return gesture.dy < -5;
      },
      onPanResponderMove: (_, gesture) => {
        if (gesture.dy < 0) {
          translateY.setValue(gesture.dy);
        }
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dy < -50) {
          Animated.timing(translateY, {
            toValue: -150,
            duration: 300,
            useNativeDriver: true,
          }).start(() => {
            setIsInsightSnackbarVisible(false);
            queryClient.setQueryData(
              QueryKeyGenerator.InsightSnackbar(),
              () => ({
                showSnackbar: false,
              })
            );
          });
        } else {
          Animated.spring(translateY, {
            toValue: 0,
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  if (allInsights.length === 0 || !isInsightSnackbarVisible) return null;

  return (
    <View style={[styles.container, { top: 0 }]}>
      <Animated.View
        {...panResponder.panHandlers}
        style={[styles.sheet, { transform: [{ translateY }] }]}
      >
        <LinearGradient
          style={styles.continWrapper}
          colors={
            allInsights[0]?.gradient || [
              colors.common.white,
              colors.common.white,
            ]
          }
        >
          <Pressable onPress={routeAndHideSnackbar}>
            <FastImage
              resizeMode="contain"
              source={{ uri: allInsights[0]?.graphic }}
              style={styles.snacbarImage}
            />
          </Pressable>
          <Pressable style={{ gap: 4 }} onPress={routeAndHideSnackbar}>
            <StyledText
              style={{ color: colors.background.tidalGreen }}
              variant="b2-m"
            >
              New Schmooze personality unlocked!
            </StyledText>
            <StyledText style={{ color: colors.background.white }} variant="b2">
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
    </View>
  );
};

export default NewInsightSnackbar;
