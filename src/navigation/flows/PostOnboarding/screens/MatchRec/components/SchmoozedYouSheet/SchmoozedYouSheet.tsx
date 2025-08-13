import { useEffect, useRef } from 'react';
import {
  ActivityIndicator,
  View,
  Animated as RnAnimated,
  Pressable,
} from 'react-native';
import Animated from 'react-native-reanimated';
import FastImage from '@d11/react-native-fast-image';

import {
  BaseButton,
  CircularProgress,
  CrossIcon,
  OutlinedText,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';
import { useFetchAvailableItems } from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import { colors, dimensions } from '@foundation';

import styles from './styles';
import type { Props } from './types';
import { AnimatedRings } from '../../../ReactToMatch/components';

const BACKGROUND = [colors.background.tidalGreen, colors.background.tidalGreen];

const SchmoozedYouSheet = ({
  navigateToSwipeMemes,
  name,
  photoUrl,
  metaText,
  action,
  userId,
  showClose,
  onClose,
}: Props) => {
  const wrapperStyles = { paddingTop: dimensions[8] };
  const opacity = useRef(new RnAnimated.Value(0));

  const { data: availableItems } = useFetchAvailableItems();

  const navigateToMemes = () => {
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

  return (
    <ScreenFrame colors={BACKGROUND}>
      <View style={styles.wrapper}>
        <View style={[styles.headerWrapper, wrapperStyles]}>
          <View style={styles.topHearts}>
            <FastImage
              source={require('@images/match-recommendation-screen/hearts.webp')}
              style={{ flex: 1 }}
            />
          </View>
          <Show when={showClose}>
            <Pressable style={styles.closeButton} onPress={onClose}>
              <CrossIcon color={colors.primary.yaleBlue} size={20} />
            </Pressable>
          </Show>
          <OutlinedText shadowVariant="lg" variant="h2-pro">
            {action === 'superlike' ? 'Supervibed' : 'Schmoozed'}
          </OutlinedText>
        </View>
        {/* <View style={styles.headerWrapper}>
          <OutlinedText shadowVariant="lg" variant="h2-pro">
            {action === 'superlike' ? 'Supervibed' : 'Schmoozed'}
          </OutlinedText>
        </View> */}
        <Show
          fallback={<ActivityIndicator animating size={'large'} />}
          when={!!(name && photoUrl)}
        >
          <>
            <View style={{ gap: 20, flexDirection: 'column' }}>
              <StyledText style={{ textAlign: 'center' }} variant="h3">
                You {action === 'superlike' ? 'supervibed with' : 'schmoozed'}{' '}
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
        <Show when={!!navigateToSwipeMemes}>
          <View style={{ flex: 1 }}>
            <BaseButton
              label="Swipe Memes"
              size="lg"
              variant="gradientBlue"
              onPress={navigateToMemes}
            />
          </View>
        </Show>
      </View>
    </ScreenFrame>
  );
};

export default SchmoozedYouSheet;
