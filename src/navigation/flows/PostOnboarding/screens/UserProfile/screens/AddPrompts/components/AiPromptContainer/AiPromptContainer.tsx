import { Keyboard, Pressable, View } from 'react-native';
import {
  StyledText,
  SparkleIcon,
  UnlikeIcon,
  LikeIcon,
  AnimatedText,
  BottomSheet,
  BottomSheetRef,
  Show,
} from '@components';

import styles from './styles';
import type { Props } from './types';
import { colors } from '@foundation';
import { useRef, useState } from 'react';
import PromptFedbackSheet from '../PromptFedbackSheet';
import Toast from 'react-native-toast-message';
import { AnalyticsManager, EventEnum } from '@managers';
import Animated, { FadeIn } from 'react-native-reanimated';

const AiPromptContainer = ({ suggestionText }: Props) => {
  const bottomSheetRef = useRef<BottomSheetRef>(null);
  const [feedback, setFeedback] = useState<'LIKED' | 'UNLIKED' | 'NA'>('NA');
  const [showFeedbackButtons, setShowFeedbackButtons] = useState(false);

  const logFeedback = (userFeedback: 'LIKED' | 'UNLIKED', reason?: string) => {
    const properties = {
      user_feedback: userFeedback + (reason ? ` - ${reason}` : ''),
      ai_feedback: suggestionText,
    };
    AnalyticsManager.logEvent({
      eventName: 'AI prompt feedback',
      properties,
      eventType: EventEnum.EditProfilePrompt,
    });
  };

  const handleFeedbackPress = (feedback: 'LIKED' | 'UNLIKED') => {
    Keyboard.dismiss();
    if (feedback === 'UNLIKED') {
      bottomSheetRef.current?.present();
    } else {
      setFeedback(feedback);
      logFeedback(feedback);
    }
  };

  const onSubmitFeedbackText = (reason: string) => {
    bottomSheetRef.current?.dismiss();
    Toast.show({
      type: 'successToast',
      text1: 'Thank you for your feedback! We’ll use it to improve.',
    });
    setFeedback('UNLIKED');
    logFeedback('UNLIKED', reason);
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.textWrapper}>
        <View style={styles.titleWrapper}>
          <SparkleIcon color={colors.primary.blueShadesBlue_4} size={12} />
          <StyledText style={styles.title} variant="b2-m">
            Try it this way
          </StyledText>
        </View>
        <AnimatedText
          content={suggestionText}
          duration={500}
          variant="b2"
          onFinish={() => setShowFeedbackButtons(true)}
        />
      </View>
      <Show when={showFeedbackButtons}>
        <Animated.View
          entering={FadeIn.delay(200).duration(200)}
          style={styles.feedbackWrapper}
        >
          <Pressable onPress={() => handleFeedbackPress('LIKED')}>
            <LikeIcon
              isSelected={feedback === 'LIKED'}
              size={16}
              fillColor={
                feedback === 'LIKED'
                  ? colors.primary.blueShadesBlue_4
                  : colors.common.transparent
              }
            />
          </Pressable>
          <View style={styles.feedbackDivider} />
          <Pressable onPress={() => handleFeedbackPress('UNLIKED')}>
            <UnlikeIcon
              size={16}
              fillColor={
                feedback === 'UNLIKED'
                  ? colors.primary.blueShadesBlue_4
                  : colors.common.transparent
              }
            />
          </Pressable>
        </Animated.View>
      </Show>
      <BottomSheet ref={bottomSheetRef}>
        <PromptFedbackSheet onSubmit={onSubmitFeedbackText} />
      </BottomSheet>
    </View>
  );
};

export default AiPromptContainer;
