import { AnalyticsManager, EventEnum } from '@managers';
import Animated, {
  runOnJS,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import {
  ArrowIcon,
  CrossIcon,
  OutlinedText,
  PrimaryButton,
  ProgressBar,
  ScreenFrame,
  Show,
  StyledText,
} from '@components';
import { Pressable, Animated as RnAnimated, View } from 'react-native';
import { colors, dimensions, gradients } from '@foundation';
import { useEffect, useMemo, useRef } from 'react';
import {
  useFetchAvailableItems,
  useFetchInitData,
  useUserDetailsQuery,
} from '@hooks';

import { AnimatedRings } from '../../../ReactToMatch/components';
import FastImage from '@d11/react-native-fast-image';
import { MatchRecCompleteProfileCard } from '../../../ExploreMode';
import type { Props } from './types';
import styles from './styles';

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
  openEditProfile,
}: Props) => {
  const wrapperStyles = { paddingTop: dimensions[8] };
  const opacity = useRef(new RnAnimated.Value(0));
  const { data: initData } = useFetchInitData();
  const { data: availableItems } = useFetchAvailableItems();
  const progress = useSharedValue(100);

  const { data: userData } = useUserDetailsQuery({
    select: (data) => ({
      userMedia: data.userMedia,
    }),
  });

  const hasPhoto = useMemo(() => {
    return (
      (userData?.userMedia.filter(
        (media) => media.humanFaceReviewState !== 'PLACEHOLDER'
      ).length ?? 0) > 0
    );
  }, [userData?.userMedia]);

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
    <ScreenFrame colors={gradients.tidalGreen}>
      <View style={styles.wrapper}>
        <View style={{ gap: dimensions[3] }}>
          <View style={[styles.headerWrapper, wrapperStyles]}>
            <View style={styles.topHearts}>
              <FastImage
                source={require('@images/match-recommendation-screen/hearts-header.webp')}
                style={{ flex: 1 }}
              />
            </View>
            <Show when={showClose || !hasPhoto}>
              <Pressable
                hitSlop={styles.hitSlop}
                style={styles.closeButton}
                onPress={onClose}
              >
                <CrossIcon color={colors.primary.yaleBlue} size={20} />
              </Pressable>
            </Show>
            <OutlinedText shadowVariant="lg" variant="h2-pro">
              {action === 'superlike'
                ? 'SUPERVIBED'
                : action == 'poke'
                ? 'POKED'
                : action === 'compliment'
                ? 'COMPLIMENTED'
                : 'SCHMOOZED'}
            </OutlinedText>
          </View>
          <Show when={forShortcut || action == 'poke'}>
            <ProgressBar
              backgroundColor={colors.greenShades.gShadesGreen_10}
              borderRadius={0}
              color={colors.greenShades.greenDull1}
              isDamped={false}
              progress={progress}
              variant="sm"
            />
          </Show>
        </View>
        <Show
          when={!!photoUrl && hasPhoto}
          fallback={
            <View
              style={{
                alignContent: 'center',
                alignItems: 'center',
              }}
            >
              <StyledText
                style={[styles.infoText, { marginTop: 40 }]}
                variant="b-ultra"
              >
                {metaText ??
                  `You ${
                    action === 'poke'
                      ? 'poked'
                      : action === 'compliment'
                      ? 'complimented'
                      : action === 'superlike'
                      ? 'supervibed'
                      : 'Schmoozed'
                  } with ${name}`}
              </StyledText>
              <FastImage
                source={{ uri: photoUrl }}
                style={[styles.image, { marginTop: 24 }]}
              />
              <RnAnimated.Image
                style={[styles.badge, { opacity: opacity.current }]}
                source={
                  action === 'superlike'
                    ? require('@images/match-recommendation-screen/supervibe-seal.webp')
                    : action === 'compliment'
                    ? require('@images/match-recommendation-screen/green-complimented.webp')
                    : action == 'poke'
                    ? require('@images/match-recommendation-screen/pokedBadge.webp')
                    : require('@images/match-recommendation-screen/schmooze-seal.webp')
                }
              />
            </View>
          }
        >
          <View style={styles.body}>
            <AnimatedRings colorScheme="green">
              <Animated.View style={styles.ringView}>
                <FastImage source={{ uri: photoUrl }} style={styles.image} />
                <RnAnimated.Image
                  style={[styles.badge, { opacity: opacity.current }]}
                  source={
                    action === 'superlike'
                      ? require('@images/match-recommendation-screen/supervibe-seal.webp')
                      : action === 'compliment'
                      ? require('@images/match-recommendation-screen/green-complimented.webp')
                      : action == 'poke'
                      ? require('@images/match-recommendation-screen/pokedBadge.webp')
                      : require('@images/match-recommendation-screen/schmooze-seal.webp')
                  }
                />
              </Animated.View>
            </AnimatedRings>
            <StyledText style={styles.infoText} variant="b1-m">
              {metaText ??
                `You ${
                  action === 'poke'
                    ? 'poked'
                    : action === 'compliment'
                    ? 'complimented'
                    : action === 'superlike'
                    ? 'supervibed'
                    : 'schmoozed'
                } with ${name}, It’s their turn now!`}
            </StyledText>
          </View>
        </Show>
        <View style={styles.supervibeWrap}>
          <Show
            fallback={
              hasPhoto ? null : (
                <MatchRecCompleteProfileCard
                  matchName={name}
                  matchUserAction={action}
                  onPressFillProfile={openEditProfile}
                />
              )
            }
            when={
              (!!navigateToSwipeMemes || !!navigateToShortcutNextProfile) &&
              hasPhoto
            }
          >
            <PrimaryButton
              iconPosition="right"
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
          </Show>
          <Show when={action === 'superlike' || action === 'compliment'}>
            <View style={styles.supervibeBalance}>
              <StyledText style={styles.balanceText} variant="b2-m">{`${
                action === 'compliment'
                  ? (availableItems?.itemsAvailable.compliment ?? 0) - 1
                  : availableItems?.itemsAvailable.superlike
              } ${
                action === 'compliment' ? 'Compliment' : 'Supervibe'
              } left`}</StyledText>
            </View>
          </Show>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default SchmoozedYouSheet;
