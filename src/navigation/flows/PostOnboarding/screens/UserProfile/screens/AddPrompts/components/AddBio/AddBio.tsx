import {
  BaseButton,
  BottomSheet,
  BottomSheetRef,
  Show,
  StyledText,
  TipsIcon,
  Triangle,
} from '@components';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  TextInput,
  View,
} from 'react-native';
import { colors, dimensions } from '@foundation';
import styles from './styles';
import { useEffect, useRef, useState } from 'react';
import Constants from 'expo-constants';
import WritingBioTipsSheet from '../WritingBioTipsSheet';
import TextArea from '../TextArea';
import { AnswerFormProps } from '../../types';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { AnalyticsManager, EventEnum } from '@managers';

const AddBio = ({ onSubmit, isLoading, initialAnswer }: AnswerFormProps) => {
  const bioTipsSheetRef = useRef<BottomSheetRef>(null);
  const [bioText, setBioText] = useState(initialAnswer);
  const isBelowTen = bioText.trim().length < 10;
  const textInputRef = useRef<TextInput>(null);
  const [tipsShown, setTipsShown] = useState(true);

  const saveBio = () => {
    Keyboard.dismiss();
    textInputRef.current?.blur();
    onSubmit && onSubmit(bioText);
  };

  const onPressTips = () => {
    Keyboard.dismiss();
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePrompt,
      eventName: 'Bio Hint Clicked',
    });
    setTimeout(() => {
      bioTipsSheetRef.current?.present();
    }, 100);
  };

  const ANSWER_MAX_LENGTH: number =
    Constants.expoConfig?.extra?.userPromptAnswerMaxLength;

  const remainingCharacters = ANSWER_MAX_LENGTH - bioText.length;
  const isRemainingCharNotMoreThan50 = remainingCharacters <= 50;

  useEffect(() => {
    const bioTipsShown =
      primitiveStorage.getBoolean(MetaInfoStorageKeys.BioTipsShown) ?? false;
    if (initialAnswer) {
      setTimeout(() => {
        setTipsShown(bioTipsShown);
      }, 1500);
      if (!bioTipsShown) {
        setTimeout(() => {
          primitiveStorage.set(MetaInfoStorageKeys.BioTipsShown, true);
          setTipsShown(true);
        }, 4000);
      }
    }
  }, [initialAnswer]);

  return (
    <>
      <View style={styles.wrapper}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={styles.keyboardAvoidingView}
        >
          <View style={styles.header}>
            <StyledText variant="h3">Bio</StyledText>
            <Pressable onPress={onPressTips}>
              <TipsIcon />
            </Pressable>
          </View>
          <View style={styles.textAreaWrap}>
            <TextArea
              autoFocus
              multiline
              blurOnSubmit={false}
              defaultValue={initialAnswer}
              maxLength={ANSWER_MAX_LENGTH}
              numberOfLines={6}
              placeholder={`Tell others what makes you you — your personal life, passions, quirks, hidden talents, life at work or college, or just dreams!`}
              placeholderTextColor={colors.typography.blueDisabled}
              onChangeText={setBioText}
            />
            <StyledText style={styles.suggestionTextWrap}>
              <StyledText style={styles.bullet} variant="c1">
                ✦
              </StyledText>{' '}
              <StyledText style={styles.suggestionText} variant="c1">
                Profiles with a good Bio are 60% more likely to get matches.
              </StyledText>{' '}
            </StyledText>
          </View>
          <View style={styles.footer}>
            <Show
              fallback={<View />}
              when={isRemainingCharNotMoreThan50 || isBelowTen}
            >
              <StyledText style={styles.remainingCharacters} variant="b2">
                {remainingCharacters == 0
                  ? 'Great! Looks good'
                  : isBelowTen
                  ? `Minimum 10 characters`
                  : `${remainingCharacters} characters left`}
              </StyledText>
            </Show>
            <BaseButton
              isDisabled={isBelowTen}
              isLoading={isLoading}
              label="Save"
              size="md"
              onPress={saveBio}
            />
          </View>
        </KeyboardAvoidingView>
        <Show when={!tipsShown}>
          <TooltipBioTips />
        </Show>
      </View>
      <BottomSheet ref={bioTipsSheetRef}>
        <WritingBioTipsSheet />
      </BottomSheet>
    </>
  );
};

export default AddBio;

const TooltipBioTips = () => {
  return (
    <Animated.View
      entering={FadeIn.duration(500)}
      exiting={FadeOut.duration(150)}
      style={styles.tooltipWrapper}
    >
      <View style={styles.tipWrapper}>
        <Triangle
          color={colors.common.black}
          position="up"
          size={dimensions[3]}
        />
      </View>
      <View style={styles.toolTipTextWrapper}>
        <StyledText style={styles.tooltipText} variant="b2-m">
          What should I write in Bio?
        </StyledText>
      </View>
    </Animated.View>
  );
};
