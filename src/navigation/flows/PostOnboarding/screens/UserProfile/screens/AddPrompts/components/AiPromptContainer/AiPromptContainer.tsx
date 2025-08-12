import {
  AnimatedText,
  BaseButton,
  BottomSheet,
  BottomSheetRef,
  Show,
  StyledText,
} from '@components';
import { AnalyticsManager, EventEnum } from '@managers';
import { useRef, useState } from 'react';

import FastImage from '@d11/react-native-fast-image';
import { colors } from '@foundation';
import { View } from 'react-native';
import Toast from 'react-native-toast-message';
import PromptFedbackSheet from '../PromptFedbackSheet';
import styles from './styles';
import type { Props } from './types';

const AiPromptContainer = ({
  prompt,
  response,
  suggestionText,
  onPressUseThis,
  isOnboarding,
}: Props) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);

  const [showFeedbackButtons, setShowFeedbackButtons] = useState(false);

  const logFeedback = (userFeedback: 'LIKED' | 'UNLIKED', reason?: string) => {
    const properties = {
      user_feedback: userFeedback + (reason ? ` - ${reason}` : ''),
      ai_feedback: suggestionText,
      prompt,
      response,
    };
    AnalyticsManager.logEvent({
      eventName: 'AI prompt feedback',
      properties,
      eventType: EventEnum.EditProfilePrompt,
    });
  };

  // const handleFeedbackPress = (feedback: 'LIKED' | 'UNLIKED') => {
  //   Keyboard.dismiss();
  //   if (feedback === 'UNLIKED') {
  //     bottomSheetRef.current?.present();
  //   } else {
  //     logFeedback(feedback);
  //   }
  // };

  const onSubmitFeedbackText = (reason: string) => {
    bottomSheetRef.current?.dismiss();
    Toast.show({
      type: 'successToast',
      text1: 'Thank you for your feedback! We’ll use it to improve.',
    });

    logFeedback('UNLIKED', reason);
  };

  return (
    <View
      style={[
        styles.wrapper,
        {
          backgroundColor: isOnboarding
            ? colors.background.white
            : colors.monoVariants.chillGrey_1,
        },
      ]}
    >
      <View style={styles.textWrapper}>
        <View style={styles.titleWrapper}>
          <FastImage
            source={require('@images/ai-bot-screen/ai-bot.webp')}
            style={{
              height: 16,
              width: 16,
            }}
          />
          <StyledText style={styles.title} variant="b2-m">
            Schmooze AI suggests
          </StyledText>
        </View>
        <AnimatedText
          content={suggestionText}
          duration={250}
          variant="b2"
          onFinish={() => setShowFeedbackButtons(true)}
        />
      </View>
      <Show when={showFeedbackButtons}>
        {/* <Animated.View
          entering={FadeIn.delay(200).duration(400)}
          style={styles.feedbackWrapper}
        >
          <Pressable onPress={() => handleFeedbackPress('LIKED')}>
            <LikeIcon isSelected={feedback === 'LIKED'} size={16} />
          </Pressable>
          <View style={styles.feedbackDivider} />
          <Pressable onPress={() => handleFeedbackPress('UNLIKED')}>
            <UnlikeIcon isSelected={feedback === 'UNLIKED'} size={16} />
          </Pressable>
        </Animated.View> */}
        {suggestionText.toLowerCase().includes('superb answer') ||
        suggestionText.toLowerCase().includes(`please rewrite it`) ? null : (
          <View
            style={{
              width: '100%',
              alignItems: 'flex-end',
            }}
          >
            <BaseButton label="Use this" size="xs" onPress={onPressUseThis} />
          </View>
        )}
      </Show>
      <BottomSheet ref={bottomSheetRef}>
        <PromptFedbackSheet onSubmit={onSubmitFeedbackText} />
      </BottomSheet>
    </View>
  );
};

export default AiPromptContainer;
