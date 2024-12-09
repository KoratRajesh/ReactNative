import {
  BaseButton,
  BottomSheet,
  BottomSheetRef,
  Show,
  StyledText,
  TipsIcon,
} from '@components';
import {
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  View,
} from 'react-native';
import { colors } from '@foundation';
import styles from './styles';
import { useRef, useState } from 'react';
import Constants from 'expo-constants';
import WritingBioTipsSheet from '../WritingBioTipsSheet';
import TextArea from '../TextArea';

const AddBio = () => {
  const bioTipsSheetRef = useRef<BottomSheetRef>(null);
  const [bioText, setBioText] = useState('');
  const isBelowTen = bioText.length < 10;

  const saveBio = () => {
    console.log(bioText);
  };

  const onPressTips = () => {
    Keyboard.dismiss();
    setTimeout(() => {
      bioTipsSheetRef.current?.present();
    }, 100);
  };

  const ANSWER_MAX_LENGTH: number =
    Constants.expoConfig?.extra?.userPromptAnswerMaxLength;

  const remainingCharacters = ANSWER_MAX_LENGTH - bioText.length;
  const isRemainingCharNotMoreThan50 = remainingCharacters <= 50;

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
              // defaultValue={initialAnswer}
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
            <Show fallback={<View />} when={isRemainingCharNotMoreThan50}>
              <StyledText style={styles.remainingCharacters} variant="b2">
                {remainingCharacters == 0
                  ? 'Great! Looks good'
                  : `${remainingCharacters} characters left`}
              </StyledText>
            </Show>
            <BaseButton
              isDisabled={isBelowTen}
              label="Save"
              size="md"
              onPress={saveBio}
            />
          </View>
        </KeyboardAvoidingView>
      </View>
      <BottomSheet ref={bioTipsSheetRef}>
        <WritingBioTipsSheet />
      </BottomSheet>
    </>
  );
};

export default AddBio;
