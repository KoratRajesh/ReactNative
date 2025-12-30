import { Pressable, View } from 'react-native';
import styles from './styles';
import { PrimaryButton, StyledText, UndoIcon } from '@components';

const UndoYourSnoozeModal = ({ onClose }: { onClose: () => void }) => {
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onClose} />
      <View style={styles.innerWrapper}>
        <View style={styles.undoIcon}>
          <UndoIcon size={24} />
        </View>
        <View style={styles.infoWrap}>
          <StyledText style={styles.title} variant="h3">
            Undo your snooze
          </StyledText>
          <StyledText style={styles.subTitle}>
            Undo the Snooze to see the profile again and change your reaction.
          </StyledText>
        </View>
        <PrimaryButton label="Ok, got it" size="lg" onPress={onClose} />
      </View>
    </View>
  );
};

export default UndoYourSnoozeModal;
