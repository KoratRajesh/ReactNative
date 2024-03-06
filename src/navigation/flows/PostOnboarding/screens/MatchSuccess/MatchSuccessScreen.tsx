import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import FastImage from 'react-native-fast-image';
import * as Haptics from 'expo-haptics';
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
} from '@components';
import { AnimatedRings, TileFrame } from './components';

import { useFetchAvailableItems } from '@hooks';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type { Props } from './types';
import { useEffect, useState } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';

const MIN_BOTTOM_PADDING = dimensions[5];

const MatchSuccessScreen = ({ navigation, route }: Props) => {
  const { data: availableItems } = useFetchAvailableItems();
  const background_gradient =
    route.params.variant === 'blue'
      ? ['#CDE7F9', '#9FD2F4']
      : [colors.tidalGreen, colors.tidalGreen];
  const title = "IT'S A MATCH";

  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(MIN_BOTTOM_PADDING, bottom),
    paddingTop: Math.max(dimensions[14], top),
  };
  const [alertOpacity, setAlertOpacity] = useState(1);

  const navigateToPrevScreen = (action: 'cross' | 'chat') => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchSuccessScreen,
      eventName: action ? 'Cross button' : 'Chat sent',
      properties: {
        matchId: route.params.matchId,
      },
    });
    if (navigation.canGoBack()) {
      // navigation.goBack();
      navigation.navigate('Home', { screen: 'SchmoozedYouMatches' });
    }
  };

  useEffect(() => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);

    const timeout = setTimeout(() => {
      setAlertOpacity(0);
    }, 3000);
    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.MatchSuccessScreen,
      eventName: 'Match Success appeared',
      properties: {
        matchId: route.params.matchId,
      },
    });
  }, [route.params.matchId]);

  const { chatRoomId, matchId, matchProfilePicUrl, matchName } = route.params;

  return (
    <ScreenFrame colors={background_gradient}>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.headerWrapper}>
          <TopNavIconButton
            icon={<CrossIcon size={dimensions[4]} />}
            size="md"
            onPress={() => navigateToPrevScreen('cross')}
          />
          <View style={styles.headerTextWrapper}>
            <OutlinedText shadowVariant="sm" variant="h2-pro">
              {title}
            </OutlinedText>
          </View>
          <Show
            when={route.params.action === 'superlike'}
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
                availableItems && availableItems?.itemsAvailable.superlike >= 0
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
        <Show when={route.params.action === 'superlike'}>
          <View
            style={{ alignSelf: 'flex-end', bottom: 20, opacity: alertOpacity }}
          >
            <Tooltip
              colorScheme="black"
              label="Supervibe left"
              tipPosition="up"
              tipXOffset={100}
            />
          </View>
        </Show>

        <View style={styles.innerWrapper}>
          <AnimatedRings>
            <TileFrame
              chatRoomId={chatRoomId}
              matchId={matchId}
              matchPicUrl={matchProfilePicUrl}
            />
          </AnimatedRings>

          <View style={styles.contentWrapper}>
            <StyledText style={styles.caption} variant="h4">
              {`Don't let your match slip away.\nDM ${matchName} now`}
            </StyledText>

            <View style={styles.timerWrapper}>
              <FastImage
                source={require('@images/match-success-screen/alarm.webp')}
                style={styles.timerIcon}
              />
              <StyledText style={styles.timerText} variant="b2-m">
                48 hrs left!
              </StyledText>
            </View>
          </View>
        </View>
        <View style={{ paddingHorizontal: dimensions[16] }}>
          <BaseButton
            label="Start Chatting"
            icon={
              <FastImage
                source={require('@images/common/chat-icon-white.webp')}
                style={{ aspectRatio: 1, width: 16 }}
              />
            }
            onPress={() =>
              navigation.navigate('ChatMessages', {
                screen: 'NonCSChatMessagesList',
                params: {
                  chatRoomId,
                },
              })
            }
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default MatchSuccessScreen;
