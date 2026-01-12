import FastImage from '@d11/react-native-fast-image';
import firestore from '@react-native-firebase/firestore';
import * as Haptics from 'expo-haptics';
import { useEffect, useMemo, useRef, useState } from 'react';
import { View } from 'react-native';
import { runOnJS, useSharedValue, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import {
  BackWithShaftIcon,
  CircularProgress,
  OutlinedText,
  PrimaryButton,
  ProgressBar,
  ScreenFrame,
  Show,
  StyledText,
  Tooltip,
  TopNavIconButton,
} from '@components';

import {
  useFetchAvailableItems,
  useFetchInitData,
  useUserDetailsQuery,
} from '@hooks';

import { colors, dimensions, gradients } from '@foundation';
import styles from './styles';

import { AnalyticsManager, EventEnum } from '@managers';
import { getAge } from '@utils';
import AnimatedRings from '../AnimatedRings';
import TileFrame from '../TileFrame';
import type { Props } from './types';
const MIN_BOTTOM_PADDING = dimensions[5];

const MatchSuccessModal = ({
  navigateToPrevScreen,
  navigateToChatScreen,
  routeParams,
  forShortcut = false,
  navigateToShortcutNextProfile,
}: Props) => {
  const { data: availableItems } = useFetchAvailableItems();
  const { data: dob = '' } = useUserDetailsQuery({
    select: (data) => data.dob,
  });
  const { data: config } = useFetchInitData();
  const timeLeft = useMemo(() => {
    return `${config?.newMatchExpiryTimeHours ?? 24} hrs left!`;
  }, [config?.newMatchExpiryTimeHours]);

  const age = getAge(new Date(dob));
  const isUnderage = age ? age < 18 : false;

  const progress = useSharedValue(100);
  const callNextAction = useRef(false);

  const background_gradient =
    routeParams.variant === 'blue'
      ? gradients.primaryBlue
      : [colors.background.tidalGreen, colors.background.tidalGreen];
  const title = isUnderage ? "It's a BFF" : "IT'S A MATCH";

  const { bottom } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(MIN_BOTTOM_PADDING, bottom),
    paddingTop: dimensions[6],
  };
  const [alertOpacity, setAlertOpacity] = useState(1);

  const onPressBack = () => {
    navigateToPrevScreen();
    // AnalyticsManager.logEvent({
    //   eventType: EventEnum.MatchSuccessScreen,
    //   eventName: 'Cross button',
    //   properties: {
    //     matchId: routeParams.matchId,
    //   },
    // });
  };

  useEffect(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    const timeout = setTimeout(() => {
      setAlertOpacity(0);
    }, 3000);
    return () => {
      clearTimeout(timeout);
    };
  }, []);

  const { matchId, matchProfilePicUrl, matchName, chatRoomId } = routeParams;

  const [chatRoomExists, setChatRoomExists] = useState(false);

  useEffect(() => {
    // Start the progress animation
    progress.value = withTiming(0, { duration: 4000 }, (isFinished) => {
      if (isFinished) {
        if (forShortcut && !callNextAction.current) {
          if (navigateToShortcutNextProfile)
            runOnJS(navigateToShortcutNextProfile)();
        } else if (chatRoomExists) {
          runOnJS(navigateToChatScreen)();
        }
      }
    });
  }, [
    progress,
    chatRoomExists,
    navigateToChatScreen,
    forShortcut,
    navigateToShortcutNextProfile,
  ]);

  useEffect(() => {
    // Check chatroom existence
    const unsubscribe = firestore()
      .collection('chatrooms_v2')
      .doc(chatRoomId)
      .onSnapshot((doc) => {
        if (doc && doc.exists()) {
          setChatRoomExists(true);

          // If progress is already complete, navigate immediately
          if (progress.value === 100) {
            navigateToChatScreen();
          }
        }
      });

    return () => {
      unsubscribe();
    };
  }, [chatRoomId, progress, navigateToChatScreen]);
  const clockDir =
    routeParams.variant === 'blue'
      ? require('@images/common/alarm-clock.webp')
      : require('@images/common/clock-green.webp');

  return (
    <ScreenFrame colors={background_gradient} screenName="Match Success screen">
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={{ gap: dimensions[3] }}>
          <View style={styles.headerWrapper}>
            <TopNavIconButton
              icon={<BackWithShaftIcon size={dimensions[4]} />}
              size="md"
              hitSlop={{
                top: dimensions[2],
                bottom: dimensions[2],
                left: dimensions[2],
                right: dimensions[2],
              }}
              onPress={onPressBack}
            />
            <View style={styles.headerTextWrapper}>
              <OutlinedText shadowVariant="sm" variant="h2-pro">
                {title}
              </OutlinedText>
            </View>
            <Show
              when={routeParams.action === 'superlike'}
              fallback={
                <View
                  style={{ height: 36, aspectRatio: 1, borderRadius: 9999 }}
                />
              }
            >
              <CircularProgress
                size={36}
                strokeWidth={4}
                availableItems={
                  availableItems &&
                  availableItems?.itemsAvailable.superlike >= 0
                    ? (availableItems?.itemsAvailable.superlike - 1).toString()
                    : '0'
                }
                percentage={
                  availableItems && availableItems.itemsAvailable.superlike >= 0
                    ? ((availableItems.itemsAvailable.superlike - 1) /
                        availableItems.itemsAllocated.superlike) *
                      100
                    : 0
                }
              />
            </Show>
          </View>
          <ProgressBar
            backgroundColor={colors.common.white}
            borderRadius={0}
            isDamped={false}
            progress={progress}
            variant="xs"
          />
        </View>
        <Show when={routeParams.action === 'superlike'}>
          <View
            style={{ alignSelf: 'flex-end', bottom: 20, opacity: alertOpacity }}
          >
            <Tooltip
              colorScheme="black"
              label="Supervibe left"
              tipPosition="up"
              tipSize={6}
              tipXOffset={100}
            />
          </View>
        </Show>

        <View style={styles.innerWrapper}>
          <AnimatedRings colorScheme={routeParams.variant}>
            <TileFrame
              matchId={matchId}
              matchPicUrl={matchProfilePicUrl}
              variant={routeParams.variant}
            />
          </AnimatedRings>
          <View style={styles.contentWrapper}>
            <StyledText style={styles.caption} variant="h4">
              {`Don't let your ${
                isUnderage ? 'BFF' : 'match'
              } slip away.\nDM ${matchName} now`}
            </StyledText>

            <View
              style={[
                styles.timerWrapper,
                {
                  backgroundColor:
                    routeParams.variant === 'green'
                      ? colors.greenShades.matchRecCard
                      : colors.common.white,
                },
              ]}
            >
              <FastImage source={clockDir} style={styles.timerIcon} />
              <StyledText
                variant="b2-m"
                style={
                  routeParams.variant === 'green'
                    ? styles.timerTextgreen
                    : styles.timerTextblue
                }
              >
                {timeLeft}
              </StyledText>
            </View>
          </View>
          {/* <Show when={forShortcut}> */}
          <View
            style={{
              alignSelf: 'center',
              marginBottom: 20,
            }}
          >
            <PrimaryButton
              label="Start Chatting"
              size="lg"
              icon={
                <FastImage
                  source={require('@images/common/chat-icon-white.webp')}
                  style={{
                    height: 20,
                    aspectRatio: 1,
                  }}
                />
              }
              onPress={() => {
                AnalyticsManager.logEvent({
                  eventType: EventEnum.MatchSuccessScreen,
                  eventName: 'CTA clicked',
                  properties: {
                    type: 'Start chatting',
                  },
                });
                callNextAction.current = true;
                navigateToChatScreen();
              }}
            />
          </View>
          {/* </Show> */}
        </View>
      </View>
    </ScreenFrame>
  );
};

export default MatchSuccessModal;
