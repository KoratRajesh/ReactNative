import { View, Pressable } from 'react-native';
import styles from './styles';
import { StyledText } from '@components';
import { Props } from './types';

const ConfirmationModal = ({
  icon,
  title,
  subtitle,
  highlightWord,
  onConfirm,
  onCancel,
  confirmText = 'Yes',
  cancelText = 'No',
}: Props) => {
  const parts = title.split(new RegExp(`(${highlightWord})`, 'gi'));
  return (
    <View style={styles.wrapper}>
      <View style={styles.iconWraper}>{icon}</View>
      <View style={styles.titleWraper}>
        <StyledText style={styles.title} variant="h3">
          {parts.map((part) => (
            <StyledText
              key={part}
              variant="h3"
              style={
                part.toLowerCase() === highlightWord.toLowerCase()
                  ? styles.highlightWord
                  : styles.title
              }
            >
              {part}
            </StyledText>
          ))}
        </StyledText>
        <StyledText style={styles.subtitle} variant="b2-m">
          {subtitle}
        </StyledText>
      </View>
      <View style={styles.buttonContainer}>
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
      </View>
    </View>
  );
};

export default ConfirmationModal;
