import {
  BaseButton,
  CircularProgress,
  OutlinedText,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';
import { colors, dimensions } from '@foundation';
import { ActivityIndicator, View } from 'react-native';
import styles from './styles';
import type { Props } from './types';
import { AnimatedRings } from '../../../MatchSuccess/components';
import { Image } from 'expo-image';
import Animated, { Easing, FadeIn } from 'react-native-reanimated';
import { useFetchAvailableItems } from '@hooks';
import { useEffect } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';

const BACKGROUND = [colors.tidalGreen, colors.tidalGreen];

const SchmoozedYouSheet = ({
  navigateToSwipeMemes,
  name,
  photoUrl,
  metaText,
  action,
  userId,
}: Props) => {
  const wrapperStyles = { paddingTop: dimensions[8] };
  const AnimatedImage = Animated.createAnimatedComponent(Image);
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

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.SchmoozedYouScreen,
      eventName: 'Appeared',
      properties: {
        userId,
      },
    });
  }, [userId]);

  return (
    <ScreenFrame colors={BACKGROUND}>
      <View style={[styles.wrapper, wrapperStyles]}>
        <View style={styles.headerWrapper}>
          <OutlinedText shadowVariant="lg" variant="h2-pro">
            Schmoozed
          </OutlinedText>
        </View>
        <Show
          fallback={<ActivityIndicator animating size={'large'} />}
          when={!!(name && photoUrl)}
        >
          <>
            <View style={{ gap: 20, flexDirection: 'column' }}>
              <StyledText style={{ textAlign: 'center' }} variant="h3">
                You schmoozed {name}
              </StyledText>
              <AnimatedRings colorScheme="green">
                <Animated.View style={styles.ringView}>
                  <Image source={photoUrl} style={styles.image} />
                  <AnimatedImage
                    style={styles.badge}
                    entering={FadeIn.easing(Easing.inOut(Easing.ease)).duration(
                      100 + 750
                    )}
                    source={
                      action === 'superlike'
                        ? require('@images/match-recommendation-screen/SupervibeBatch.webp')
                        : require('@images/match-recommendation-screen/schmoozeBadge.webp')
                    }
                  />
                </Animated.View>
              </AnimatedRings>
            </View>
            <StyledText
              style={{ textAlign: 'center', marginTop: 64 }}
              variant="h3"
            >
              {metaText}
            </StyledText>
          </>
        </Show>
      </View>
      <View
        style={{
          paddingHorizontal: 20,
          paddingBottom: 32,
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            width: '100%',
            gap: 12,
            justifyContent: 'center',
          }}
        >
          <Show when={action === 'superlike'}>
            <View
              style={{
                // flex: 1,
                padding: 8,
                flexDirection: 'row',
                alignItems: 'center',
                gap: 8,
                backgroundColor: colors.darkGreen,
                borderRadius: 40,
              }}
            >
              <CircularProgress
                fill="white"
                size={dimensions[9]}
                strokeWidth={4}
                availableItems={
                  availableItems &&
                  availableItems?.itemsAvailable.superlike >= 0
                    ? availableItems?.itemsAvailable.superlike
                    : 0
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
                onPress={navigateToMemes}
              />
            </View>
          </Show>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default SchmoozedYouSheet;
