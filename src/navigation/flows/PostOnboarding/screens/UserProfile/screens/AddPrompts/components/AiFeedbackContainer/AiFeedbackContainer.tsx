import { BaseButton, Show, SparkleIcon } from '@components';
import AiPromptContainer from '../AiPromptContainer';
import { AiFeedbackContainerRef, Props } from './types';
import { colors } from '@foundation';
import AnimatedLottieView from 'lottie-react-native';
import styles from './styles';
import { forwardRef, useCallback, useImperativeHandle, useRef } from 'react';
import { Animated } from 'react-native';

const ANIMATION_DURATION = 350;
const AiFeedbackContainer = forwardRef<AiFeedbackContainerRef, Props>(
  (
    {
      uiState,
      aiFeedback,
      getFeedback,
      isFeedbackLoading,
      showFeedbackButton = false,
      prompt,
      response,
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
          <SparkleIcon color={colors.background.tidalGreen} size={12} />
        }
      >
        <AnimatedLottieView
          autoPlay
          loop
          source={require('@assets/lottie/user-profile/blur-ai-star.json')}
          speed={1.75}
          style={{ aspectRatio: 1, height: 16 }}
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
              icon={buttonIcon}
              isDisabled={uiState.isWaitingForUserInput}
              isLoading={isFeedbackLoading}
              label="Get AI feedback"
              size="sm"
              variant="black"
              onPress={getFeedback}
            />
          </Animated.View>
        </Show>

        <Show when={uiState.isAiPromptVisible}>
          <AiPromptContainer
            prompt={prompt}
            response={response}
            suggestionText={aiFeedback}
          />
        </Show>
      </>
    );
  }
);

export default AiFeedbackContainer;
