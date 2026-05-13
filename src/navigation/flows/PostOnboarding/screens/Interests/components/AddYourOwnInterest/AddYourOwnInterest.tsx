import { InfoIcon, PrimaryButton, StyledText } from '@components';
import { Keyboard, View, TextInput as RNTextInput } from 'react-native';
import styles from './styles';
import { Props } from './types';
import { useEffect, useRef, useState } from 'react';
import { BottomSheetTextInput } from '@gorhom/bottom-sheet';
import { borderRadii, colors, dimensions } from '@foundation';

const MAX_LENGTH: number = 20;
const MIN_LENGTH: number = 3;

const AddYourOwnInterest = ({ onPressSave, onError }: Props) => {
  const [interest, setInterest] = useState<string>('');
  const [emoji, setEmoji] = useState<string>('✍🏻');
  const inputRef = useRef<RNTextInput>(null);
  const isInterestBelowRange = interest.trim().length < MIN_LENGTH;
  const [showWarning, setShowWarning] = useState(false);

  const onPress = () => {
    Keyboard.dismiss();
    onPressSave(`${emoji} ${interest.trim()}`);
  };

  const onChangeText = (text: string) => {
    const filteredText = text.replace(/[^A-Za-z0-9 ]/g, '');
    const sanitizedText = filteredText.replace(/  +/g, ' ');
    if (sanitizedText.length > MAX_LENGTH) {
      setShowWarning(true);
      onError(`max_characters`);
    } else {
      setInterest(sanitizedText);
      setShowWarning(sanitizedText.length === MAX_LENGTH);
    }
  };

  const onEmojiInputChange = (text: string) => {
    const characters = [...text];
    const lastChar = characters.pop() || '';
    if (lastChar && /\p{Extended_Pictographic}/u.test(lastChar)) {
      setEmoji(lastChar);
      inputRef.current?.focus();
    }
  };
  useEffect(() => {
    setTimeout(() => {
      inputRef.current?.focus();
    }, 1000);
  }, []);

  return (
    <View style={styles.wrapper}>
      <StyledText variant="h4">Add a custom interest</StyledText>
      <View style={styles.insideContent}>
        <View style={styles.inputRow}>
          <View style={styles.emojiButton}>
            <BottomSheetTextInput
              style={styles.emojiInput}
              value={emoji}
              onChangeText={onEmojiInputChange}
            />
          </View>
          <View
            style={{
              flex: 1,
              paddingHorizontal: 4,
              borderWidth: 1,
              borderRadius: 4,
              justifyContent: 'center',
              backgroundColor: colors.monoVariants.chillGrey_1,
              borderColor: colors.divider.dividerWhiteDiv,
            }}
          >
            <BottomSheetTextInput
              ref={inputRef}
              // autoFocus
              maxLength={MAX_LENGTH}
              numberOfLines={1}
              placeholder={'Calligraphy'}
              style={styles.textInput}
              value={interest}
              onChangeText={onChangeText}
            />
            <View
              style={[
                styles.warningContainer,
                { opacity: showWarning ? 1 : 0 },
              ]}
            >
              <View style={styles.infoIcon}>
                <InfoIcon color={colors.semantics.cinnamonRed} size={16} />
              </View>
              <StyledText style={styles.warningText} variant="b2-m">
                Keep it under {MAX_LENGTH} characters
              </StyledText>
            </View>
          </View>
        </View>
      </View>
      <View style={styles.buttonContainer}>
        <PrimaryButton
          borderWidth={0}
          isDisabled={isInterestBelowRange}
          label={''}
          size="md"
          customChild={
            <StyledText
              style={{
                top: -1,
                color: isInterestBelowRange
                  ? colors.typography.blueDisabled
                  : colors.common.white,
              }}
            >
              Save
            </StyledText>
          }
          onPress={onPress}
        />
      </View>
    </View>
  );
};

export default AddYourOwnInterest;
