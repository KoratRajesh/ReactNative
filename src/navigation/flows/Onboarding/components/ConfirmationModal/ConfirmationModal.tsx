import { View, Pressable } from 'react-native';
import styles from './styles';
import { HighlightedText, PrimaryButton, Show, StyledText } from '@components';
import { Props } from './types';
import { colors } from '@foundation';

const ConfirmationModal = ({
  icon,
  title,
  subtitle,
  highlightWords,
  onConfirm,
  onCancel,
  confirmText = 'Yes',
  cancelText = 'No',
  showPrimaryButton = false,
  exactMatch = false,
  iconWrapperStyle=null
}: Props) => {
  return (
    <View style={[styles.wrapper, icon ? styles.withIcon : styles.withoutIcon]}>
      <Show when={!!icon}>
        <View style={iconWrapperStyle || styles.iconWraper}>{icon}</View>
      </Show>
      <View style={styles.titleWraper}>
        <HighlightedText
          color={colors.primary.blueShadesBlue_4}
          colorVariant="h3"
          coloredWords={highlightWords}
          exactMatch={exactMatch}
          style={styles.title}
          text={title}
          variant="h3"
        />
        <StyledText style={styles.subtitle} variant="b2-m">
          {subtitle}
        </StyledText>
      </View>
      <View style={styles.buttonContainer}>
        <Show
          when={showPrimaryButton}
          fallback={
            <>
              <Pressable style={styles.button} onPress={onConfirm}>
                <StyledText style={styles.buttonText} variant="b1-m">
                  {confirmText}
                </StyledText>
              </Pressable>
              <Pressable style={styles.button} onPress={onCancel}>
                <StyledText style={styles.buttonText} variant="b1-m">
                  {cancelText}
                </StyledText>
              </Pressable>
            </>
          }
        >
          <>
            <Pressable style={styles.button} onPress={onCancel}>
              <StyledText style={styles.buttonText} variant="b1-m">
                {cancelText}
              </StyledText>
            </Pressable>
            <View style={styles.primaryButtonWrap}>
              <PrimaryButton
                borderWidth={0}
                label={confirmText}
                size="md"
                onPress={onConfirm}
              />
            </View>
          </>
        </Show>
      </View>
    </View>
  );
};

export default ConfirmationModal;
