import { useEffect, useReducer, useState } from 'react';
import { Image, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  FadeIn,
  FadeOut,
  useAnimatedStyle,
} from 'react-native-reanimated';

import {
  CrossIcon,
  IconButton,
  OutlinedText,
  ScreenFrame,
  Show,
  StyledText,
  Tooltip,
} from '@components';
import { AnimatedRings, TextInputBox, TileFrame } from './components';

import { useKeyboardInsets, useUserDetailsQuery } from '@hooks';
import { useToast } from '@providers';

import styles from './styles';
import { colors, dimensions } from '@foundation';

import type {
  KeyboardAdjustableFrameProps,
  Props,
  WrappedTextInputBoxProps,
} from './types';

const MIN_BOTTOM_PADDING = dimensions[5];
const BACKGROUND_GRADIENT = [colors.tidalGreen, colors.tidalGreen];

const MatchSuccessScreen = ({ navigation, route }: Props) => {
  const title = "IT'SAMATCH";

  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(MIN_BOTTOM_PADDING, bottom),
    paddingTop: Math.max(dimensions[14], top),
  };

  const navigateToPrevScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const { chatRoomId, matchId, matchProfilePicUrl, matchName } = route.params;

  return (
    <ScreenFrame colors={BACKGROUND_GRADIENT}>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.headerWrapper}>
          <IconButton
            icon={<CrossIcon size={dimensions[4]} />}
            size="md"
            onPress={navigateToPrevScreen}
          />
          <View style={styles.headerTextWrapper}>
            <OutlinedText shadowVariant="sm" variant="h2-pro">
              {title}
            </OutlinedText>
          </View>
        </View>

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
              Make the first move with {matchName} and save your match!
            </StyledText>

            <View style={styles.timerWrapper}>
              <Image
                source={require('@images/match-success-screen/alarm.webp')}
                style={styles.timerIcon}
              />
              <StyledText style={styles.timerText} variant="b2-m">
                48 hrs left!
              </StyledText>
            </View>
          </View>
        </View>

        <KeyboardAdjustableFrame>
          <WrappedTextInputBox
            chatRoomId={chatRoomId}
            matchName={matchName}
            onSendSuccess={navigateToPrevScreen}
          />
        </KeyboardAdjustableFrame>
      </View>
    </ScreenFrame>
  );
};

const KeyboardAdjustableFrame = ({
  children,
}: KeyboardAdjustableFrameProps) => {
  const { height } = useKeyboardInsets();

  /**
   * This block tightly couples the component to this screen. If this component is planned
   * for re-use, kindly remove this block and adjust the `paddingBottom` in styles to only
   * use `height` shared value.
   */
  const { bottom } = useSafeAreaInsets();
  const noKeyboardBottomOffset = Math.max(MIN_BOTTOM_PADDING, bottom);

  const wrapperStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateY: -Math.max(
            0,
            height.value - noKeyboardBottomOffset + MIN_BOTTOM_PADDING
          ),
        },
      ],
    };
  });

  return <Animated.View style={wrapperStyle}>{children}</Animated.View>;
};

const WrappedTextInputBox = ({
  chatRoomId,
  matchName,
  onSendSuccess,
}: WrappedTextInputBoxProps) => {
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      setIsTooltipVisible(true);
    }, 2000);

    return () => clearTimeout(timeoutId);
  }, []);

  const [isInputFocusedOnce, turnOnFocusState] = useReducer(() => true, false);

  const { data: selfUserId } = useUserDetailsQuery({
    select: (data) => data.userId,
    notifyOnChangeProps: ['data'],
  });

  const showToast = useToast();
  const messageSentHandler = () => {
    onSendSuccess();
    showToast({
      label: `Message sent to ${matchName}`,
      type: 'message',
    });
  };

  return (
    <View style={styles.inputWrapper}>
      <Show when={!isInputFocusedOnce && isTooltipVisible}>
        <Animated.View
          entering={FadeIn.duration(200)}
          exiting={FadeOut.duration(150)}
        >
          <Tooltip colorScheme="yellow" label="Not sure what to say first?" />
        </Animated.View>
      </Show>
      <TextInputBox
        chatRoomId={chatRoomId}
        selfUserId={selfUserId ?? -1}
        onFocus={turnOnFocusState}
        onSendSuccess={messageSentHandler}
      />
    </View>
  );
};

export default MatchSuccessScreen;
