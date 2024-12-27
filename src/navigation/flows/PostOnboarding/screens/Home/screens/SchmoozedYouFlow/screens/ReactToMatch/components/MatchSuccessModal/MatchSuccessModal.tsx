import { useCallback, useEffect, useState } from 'react';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import FastImage from 'react-native-fast-image';
import * as Haptics from 'expo-haptics';
import firestore from '@react-native-firebase/firestore';
import { useSharedValue, withTiming } from 'react-native-reanimated';

import {
  CrossIcon,
  TopNavIconButton,
  OutlinedText,
  ScreenFrame,
  StyledText,
  CircularProgress,
  Tooltip,
  Show,
  BaseButton,
  ProgressBar,
} from '@components';

import { useFetchAvailableItems, useUserDetailsQuery } from '@hooks';

import styles from './styles';
import { colors, dimensions, gradients } from '@foundation';

import { AnalyticsManager, EventEnum } from '@managers';
import AnimatedRings from '../AnimatedRings';
import TileFrame from '../TileFrame';
import type { Props } from './types';
import { getAge } from '@utils';
const MIN_BOTTOM_PADDING = dimensions[5];

const MatchSuccessModal = ({
  navigateToPrevScreen,
  navigateToChatScreen,
  navigateToMatchProfile,
  routeParams,
}: Props) => {
  const { data: availableItems } = useFetchAvailableItems();
  const { data: dob = '' } = useUserDetailsQuery({
    select: (data) => data.dob,
  });
  const age = getAge(new Date(dob));
  const isUnderage = age ? age < 18 : false;

  const progress = useSharedValue(10);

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
  const [isDisabled, setIsDisabled] = useState(true);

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

  const onPressChat = useCallback(() => {
    navigateToChatScreen();
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchSuccessScreen,
      eventName: 'Chat sent',
      properties: {
        matchId: routeParams.matchId,
      },
    });
  }, [navigateToChatScreen, routeParams.matchId]);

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

  useEffect(() => {
    let timeout: NodeJS.Timeout;
    const listener = firestore()
      .collection('chatrooms_v2')
      .doc(chatRoomId)
      .onSnapshot((doc) => {
        if (doc.exists) {
          progress.value = withTiming(100, { duration: 0.5 * 1000 });
          timeout = setTimeout(() => {
            navigateToChatScreen();
            setIsDisabled(false);
          }, 0.5 * 1000);
        }
      });

    return () => {
      listener();
      clearTimeout(timeout);
    };
  }, [chatRoomId, navigateToChatScreen, progress]);

  const clockDir =
    routeParams.variant === 'blue'
      ? require('@images/common/alarm-clock.webp')
      : require('@images/common/clock-green.webp');

  useEffect(() => {
    progress.value = withTiming(100, { duration: 3 * 1000 });
  }, [progress]);

  return (
    <ScreenFrame colors={background_gradient} screenName="Match Success screen">
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={{ gap: dimensions[3] }}>
          <View style={styles.headerWrapper}>
            <TopNavIconButton
              icon={<CrossIcon size={dimensions[4]} />}
              size="md"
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
            progress={progress}
            variant="sm"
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
              navigateToMatchProfile={navigateToMatchProfile}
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
                48 hrs left!
              </StyledText>
            </View>
            <View style={{ paddingHorizontal: dimensions[16] }}>
              <BaseButton
                isDisabled={isDisabled}
                label="Start Chatting"
                icon={
                  <FastImage
                    source={require('@images/common/chat-icon-white.webp')}
                    style={{ aspectRatio: 1, width: 16 }}
                  />
                }
                onPress={onPressChat}
              />
            </View>
          </View>
        </View>
      </View>
    </ScreenFrame>
  );
};

export default MatchSuccessModal;
