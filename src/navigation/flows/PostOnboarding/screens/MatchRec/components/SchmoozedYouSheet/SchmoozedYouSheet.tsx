import { useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  View,
  Animated as RnAnimated,
  Pressable,
} from 'react-native';
import Animated, {
  runOnJS,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import FastImage from '@d11/react-native-fast-image';

import {
  ArrowIcon,
  CircularProgress,
  CrossIcon,
  OutlinedText,
  PrimaryButton,
  ProgressBar,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';
import { useFetchAvailableItems, useFetchInitData } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { colors, dimensions } from '@foundation';

import styles from './styles';
import type { Props } from './types';
import { AnimatedRings } from '../../../ReactToMatch/components';

const BACKGROUND = [colors.background.tidalGreen, colors.background.tidalGreen];

const SchmoozedYouSheet = ({
  navigateToShortcutNextProfile,
  navigateToSwipeMemes,
  name,
  photoUrl,
  metaText,
  action,
  userId,
  showClose,
  onClose,
  forShortcut,
}: Props) => {
  const wrapperStyles = { paddingTop: dimensions[8] };
  const opacity = useRef(new RnAnimated.Value(0));
  const { data: initData } = useFetchInitData();
  const { data: availableItems } = useFetchAvailableItems();
  const progress = useSharedValue(100);

  const navigateToMemes = () => {
    if (forShortcut) {
      if (navigateToShortcutNextProfile) {
        AnalyticsManager.logEvent({
          eventType: EventEnum.MatchSuccessScreen,
          eventName: 'CTA clicked',
          properties: {
            type: 'Next profile',
          },
        });
        navigateToShortcutNextProfile();
      }
    } else if (action == 'poke') {
      navigateToShortcutNextProfile?.();
      AnalyticsManager.logEvent({
        eventType: EventEnum.MatchSuccessScreen,
        eventName: 'CTA clicked',
        properties: {
          type: 'See Next profile',
          gender: initData?.gender,
        },
      });
    } else {
      AnalyticsManager.logEvent({
        eventType: EventEnum.SchmoozedYouScreen,
        eventName: 'Swipe memes button',
        properties: {
          userId,
        },
      });
      if (navigateToSwipeMemes) {
        navigateToSwipeMemes();
      }
    }
  };

  // useEffect(() => {
  //   AnalyticsManager.logEvent({
  //     eventType: EventEnum.SchmoozedYouScreen,
  //     eventName: 'Appeared',
  //     properties: {
  //       userId,
  //     },
  //   });
  // }, [userId]);

  useEffect(() => {
    RnAnimated.timing(opacity.current, {
      toValue: 1,
      duration: 1200,
      useNativeDriver: false,
    }).start();
  }, []);

  useEffect(() => {
    // Start the progress animation
    progress.value = withTiming(0, { duration: 4000 }, (isFinished) => {
      if (
        isFinished &&
        (forShortcut || action == 'poke') &&
        navigateToShortcutNextProfile
      ) {
        runOnJS(navigateToShortcutNextProfile)();
      }
    });
  }, [action, forShortcut, navigateToShortcutNextProfile, progress]);

  return (
    <ScreenFrame colors={BACKGROUND}>
      <View style={styles.wrapper}>
        <View style={{ gap: dimensions[3] }}>
          <View style={[styles.headerWrapper, wrapperStyles]}>
            <View style={styles.topHearts}>
              <FastImage
                source={require('@images/match-recommendation-screen/hearts-header.webp')}
                style={{ flex: 1 }}
              />
            </View>
            <Show when={showClose}>
              <Pressable
                style={styles.closeButton}
                hitSlop={{
                  top: dimensions[2],
                  bottom: dimensions[2],
                  left: dimensions[2],
                  right: dimensions[2],
                }}
                onPress={onClose}
              >
                <CrossIcon color={colors.primary.yaleBlue} size={20} />
              </Pressable>
            </Show>
            <OutlinedText shadowVariant="lg" variant="h2-pro">
              {action === 'superlike'
                ? 'Supervibed'
                : action == 'poke'
                ? 'Poked'
                : 'Schmoozed'}
            </OutlinedText>
          </View>
          <Show when={forShortcut || action == 'poke'}>
            <ProgressBar
              backgroundColor={colors.greenShades.gShadesGreen_10}
              borderRadius={0}
              color={colors.greenShades.greenDull1}
              isDamped={false}
              progress={progress}
              variant="xs"
            />
          </Show>
        </View>
        <Show
          fallback={<ActivityIndicator animating size={'large'} />}
          when={!!(name && photoUrl)}
        >
          <>
            <View style={{ gap: 20, flexDirection: 'column' }}>
              <StyledText style={{ textAlign: 'center' }} variant="h3">
                You{' '}
                {action === 'superlike'
                  ? 'supervibed with'
                  : action == 'poke'
                  ? 'poked'
                  : 'schmoozed'}{' '}
                {name}
              </StyledText>
              <AnimatedRings colorScheme="green">
                <Animated.View style={styles.ringView}>
                  <FastImage source={{ uri: photoUrl }} style={styles.image} />
                  <RnAnimated.Image
                    style={[styles.badge, { opacity: opacity.current }]}
                    source={
                      action === 'superlike'
                        ? require('@images/match-recommendation-screen/GreenSupervibe.webp')
                        : action == 'poke'
                        ? require('@images/match-recommendation-screen/pokedBadge.webp')
                        : require('@images/match-recommendation-screen/schmoozeBadge.webp')
                    }
                  />
                </Animated.View>
              </AnimatedRings>
            </View>
            <StyledText style={styles.metaText} variant="h3">
              {metaText}
            </StyledText>
          </>
        </Show>
      </View>
      <View style={styles.superlikeWrapper}>
        <Show when={action === 'superlike'}>
          <View style={styles.progressWrapper}>
            <CircularProgress
              fill="white"
              size={dimensions[9]}
              strokeWidth={4}
              availableItems={
                availableItems && availableItems?.itemsAvailable.superlike >= 0
                  ? availableItems?.itemsAvailable.superlike.toString()
                  : '0'
              }
              percentage={
                availableItems && availableItems.itemsAvailable.superlike >= 0
                  ? (availableItems.itemsAvailable.superlike /
                      availableItems.itemsAllocated.superlike) *
                    100
                  : 0
              }
            />
            <StyledText variant="b1-m">Supervibe left</StyledText>
          </View>
        </Show>
        <Show when={!!navigateToSwipeMemes || !!navigateToShortcutNextProfile}>
          <View style={{ flex: 1 }}>
            <PrimaryButton
              iconPosition="right"
              size="lg"
              icon={
                forShortcut || action == 'poke' ? (
                  <ArrowIcon color={colors.common.white} size={12} />
                ) : null
              }
              label={
                forShortcut || action == 'poke'
                  ? 'See next profile'
                  : 'Swipe Memes'
              }
              onPress={navigateToMemes}
            />
          </View>
        </Show>
      </View>
    </ScreenFrame>
  );
};

export default SchmoozedYouSheet;
