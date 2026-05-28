import { PrimaryButton, StyledText } from '@components';
import FastImage, { Source } from '@d11/react-native-fast-image';
// import { AnalyticsManager, EventEnum } from '@managers';
import React, { memo, useEffect, useRef } from 'react';
import { Animated, StyleSheet, View } from 'react-native';
import CardFrame from '../CardFrame';
import { colors, dimensions } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';

export interface SelectionCardWrapperProps {
  isFirstCard: boolean;
  iconSource?: Source;
  bgSource: Source;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  onSave: () => void;
  isSaveVisible: boolean;
  isSaveLoading?: boolean;
  eventName: string;
}

const ANIMATION_DURATION = 3000;

const SelectionCardWrapper = ({
  isFirstCard,
  iconSource,
  bgSource,
  title,
  subtitle,
  children,
  onSave,
  isSaveVisible,
  isSaveLoading = false,
  eventName,
}: SelectionCardWrapperProps) => {
  const progressAnim = useRef(new Animated.Value(100)).current;

  useEffect(() => {
    if (isFirstCard) {
      // AnalyticsManager.logEvent({
      //   eventType: EventEnum.MemeCard,
      //   eventName: `${eventName} appeared`,
      // });
      Animated.timing(progressAnim, {
        toValue: 0,
        duration: ANIMATION_DURATION,
        useNativeDriver: false,
      }).start();
    }
    return () => progressAnim.stopAnimation();
  }, [isFirstCard, progressAnim, eventName]);

  return (
    <CardFrame extraStyles={styles.cardFrame}>
      <FastImage source={bgSource} style={styles.screenBg} />
      <LinearGradient
        colors={['#071C2C', '#000000']}
        style={styles.gradientBg}
      />
      <View style={styles.wrapper}>
        <FastImage
          resizeMode="contain"
          source={iconSource}
          style={styles.headerImage}
        />
        <StyledText style={styles.title} variant="h2">
          {title}
        </StyledText>
        {!!subtitle && (
          <StyledText style={styles.subtitle} variant="b2">
            {subtitle}
          </StyledText>
        )}
        <View style={styles.contentContainer}>{children}</View>
        <View style={styles.buttonContainer}>
          {isSaveVisible ? (
            <PrimaryButton
              isLoading={isSaveLoading}
              label="Save"
              size="lg"
              variant="white"
              onPress={onSave}
            />
          ) : null}
        </View>
      </View>
      <View style={styles.progressContainer}>
        <Animated.View
          style={[
            styles.progressBar,
            {
              width: progressAnim.interpolate({
                inputRange: [0, 100],
                outputRange: ['0%', '100%'],
              }),
            },
          ]}
        />
      </View>
    </CardFrame>
  );
};

const styles = StyleSheet.create({
  buttonContainer: {
    width: '100%',
  },
  cardFrame: { borderColor: colors.typography.tDisabled, borderWidth: 0.8 },
  contentContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: dimensions[3],
    justifyContent: 'center',
    marginVertical: dimensions[5],
    width: '100%',
  },
  gradientBg: {
    ...StyleSheet.absoluteFillObject,
    opacity: 0.6,
  },
  headerImage: {
    aspectRatio: 1,
    height: 60,
    marginBottom: dimensions[2],
  },
  progressBar: {
    backgroundColor: colors.background.tidalGreen,
    height: '100%',
  },
  progressContainer: {
    backgroundColor: colors.common.transparent,
    height: dimensions[1.5],
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
  screenBg: StyleSheet.absoluteFillObject,
  subtitle: {
    color: colors.common.white,
    marginTop: dimensions[1],
    textAlign: 'center',
  },
  title: {
    color: colors.common.white,
    textAlign: 'center',
  },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
    width: '100%',
  },
});

export default memo(SelectionCardWrapper);
