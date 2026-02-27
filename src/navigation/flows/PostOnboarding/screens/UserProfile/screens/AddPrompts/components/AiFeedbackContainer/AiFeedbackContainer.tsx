import { AiFeedbackContainerRef, Props } from './types';
import { BaseButton, Show } from '@components';
import { forwardRef, useCallback, useImperativeHandle, useRef } from 'react';

import AiPromptContainer from '../AiPromptContainer';
import { Animated } from 'react-native';
import AnimatedLottieView from 'lottie-react-native';
import FastImage from '@d11/react-native-fast-image';
import styles from './styles';

const ANIMATION_DURATION = 350;
const AiFeedbackContainer = forwardRef<AiFeedbackContainerRef, Props>(
  (
    {
      uiState,
      aiFeedback,
      answerType,
      getFeedback,
      isFeedbackLoading,
      showFeedbackButton = false,
      prompt,
      response,
      onPressUseThis,
      isOnboarding,
    },
    ref
  ) => {
    const slideAnim = useRef(
      new Animated.Value(showFeedbackButton ? 0 : -60)
    ).current;
    const buttonIcon = (
      <Show
        when={uiState.isWaitingForUserInput}
        fallback={
          <FastImage
            source={require('@images/ai-bot-screen/ai-bot-icon-square.webp')}
            style={{
              height: 20,
              width: 20,
            }}
          />
        }
      >
        <AnimatedLottieView
          autoPlay
          cacheComposition
          loop
          source={require('@lottie/common/loader.json')}
          style={{ height: 20, width: 20 }}
        />
      </Show>
    );

    const triggerButtonAnimation = useCallback(() => {
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: ANIMATION_DURATION,
        useNativeDriver: true, // Enabled for better performance
      }).start();
    }, [slideAnim]);

    const triggerTopAnimation = useCallback(() => {
      Animated.timing(slideAnim, {
        toValue: -60, // Moves it back up
        duration: ANIMATION_DURATION,
        useNativeDriver: true,
      }).start();
    }, [slideAnim]);

    useImperativeHandle(
      ref,
      () => ({
        triggerButtonAnimation: triggerButtonAnimation,
        triggerTopAnimation: triggerTopAnimation,
      }),
      [triggerButtonAnimation, triggerTopAnimation]
    );
    return (
      <>
        <Show
          when={uiState.isButtonVisible ? !uiState.isAiPromptVisible : false}
        >
          <Animated.View
            style={[
              styles.buttonWrapper,
              {
                transform: [{ translateY: slideAnim }],
              },
            ]}
          >
            <BaseButton
              gap={2}
              icon={buttonIcon}
              isDisabled={uiState.isWaitingForUserInput}
              isLoading={isFeedbackLoading}
              label="Make it better"
              paddingHorizontal={8}
              size="sm"
              variant="black"
              onPress={getFeedback}
            />
          </Animated.View>
        </Show>

        <Show when={uiState.isAiPromptVisible}>
          <AiPromptContainer
            answerType={answerType}
            isOnboarding={isOnboarding}
            prompt={prompt}
            response={response}
            suggestionText={aiFeedback}
            onPressUseThis={onPressUseThis}
          />
        </Show>
      </>
    );
  }
);

export default AiFeedbackContainer;
