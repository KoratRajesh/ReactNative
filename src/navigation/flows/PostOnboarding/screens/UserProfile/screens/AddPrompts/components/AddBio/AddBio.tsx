import {
  BottomSheet,
  BottomSheetRef,
  Show,
  StyledText,
  TipsIcon,
} from '@components';
import { Keyboard, Pressable, TextInput, View } from 'react-native';
import { colors } from '@foundation';
import styles from './styles';
import { useEffect, useRef, useState } from 'react';
import Constants from 'expo-constants';
import WritingBioTipsSheet from '../WritingBioTipsSheet';
import TextArea from '../TextArea';
import { AnswerFormProps } from '../../types';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { AnalyticsManager, EventEnum } from '@managers';
import Tip from '@components/oasis/Tooltip/Tip';
import SavePromtFooter from '../SavePromtFooter';

const ANSWER_MAX_LENGTH: number =
  Constants.expoConfig?.extra?.userPromptAnswerMaxLength;

const AddBio = ({ onSubmit, isLoading, initialAnswer }: AnswerFormProps) => {
  const bioTipsSheetRef = useRef<BottomSheetRef>(null);
  const [bioText, setBioText] = useState(initialAnswer);
  const isBelowTen = bioText.trim().length < 10;
  const textInputRef = useRef<TextInput>(null);
  const [tipsShown, setTipsShown] = useState(true);

  const saveBio = () => {
    Keyboard.dismiss();
    textInputRef.current?.blur();
    onSubmit && onSubmit({ answer: bioText, isExternal: false });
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

  const remainingCharacters = ANSWER_MAX_LENGTH - bioText.length;
  const isRemainingCharNotMoreThan50 = remainingCharacters <= 50;

  useEffect(() => {
    let timeout1: NodeJS.Timeout;
    let timeout2: NodeJS.Timeout;
    const bioTipsShown =
      primitiveStorage.getBoolean(MetaInfoStorageKeys.BioTipsShown) ?? false;
    if (initialAnswer) {
      timeout1 = setTimeout(() => {
        setTipsShown(bioTipsShown);
      }, 1500);
      if (!bioTipsShown) {
        timeout2 = setTimeout(() => {
          primitiveStorage.set(MetaInfoStorageKeys.BioTipsShown, true);
          setTipsShown(true);
        }, 4000);
      }
    }
    return () => {
      clearTimeout(timeout1);
      clearTimeout(timeout2);
    };
  }, [initialAnswer]);

  return (
    <>
      <View style={styles.wrapper}>
        <View style={styles.header}>
          <StyledText variant="h3">Bio</StyledText>
          <Pressable style={styles.tipsIcon} onPress={onPressTips}>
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
            <StyledText style={styles.suggestionText} variant="c1-i">
              Profiles with a good Bio are 60% more likely to get matches.
            </StyledText>{' '}
          </StyledText>
        </View>
        <SavePromtFooter
          isDisabled={isBelowTen}
          isLoading={isLoading}
          infoText={
            isRemainingCharNotMoreThan50 || isBelowTen
              ? remainingCharacters == 0
                ? 'Great! Looks good'
                : isBelowTen
                ? `Minimum 10 characters`
                : `${remainingCharacters} characters left`
              : ''
          }
          onSavePress={saveBio}
        />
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
        <Tip color={colors.common.black} />
      </View>
      <View style={styles.toolTipTextWrapper}>
        <StyledText style={styles.tooltipText} variant="b2-m">
          What should I write in Bio?
        </StyledText>
      </View>
    </Animated.View>
  );
};
