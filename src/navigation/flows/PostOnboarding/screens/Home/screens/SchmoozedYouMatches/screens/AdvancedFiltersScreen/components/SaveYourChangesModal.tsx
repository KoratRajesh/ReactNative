import { PrimaryButton, StyledText } from '@components';
import { Pressable, StyleSheet, View } from 'react-native';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const SaveYourChangesModal = ({
  onClose,
  onPressNo,
  onPressYes,
}: {
  onClose: () => void;
  onPressNo: () => void;
  onPressYes: () => void;
}) => {
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onClose} />
      <View style={styles.innerWrapper}>
        <StyledText style={styles.title} variant="h3">
          Save your changes?
        </StyledText>
        <StyledText style={styles.infoText} variant="b2-m">
          You changed your filters. Save before going back?
        </StyledText>
        <View style={styles.buttonWrapper}>
          <Pressable style={styles.noButton} onPress={onPressNo}>
            <StyledText style={styles.noButtonText}>No</StyledText>
          </Pressable>
          <View style={styles.yesButton}>
            <PrimaryButton
              borderWidth={0}
              label="Yes, save"
              size="md"
              onPress={onPressYes}
            />
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.6,
  },
  buttonWrapper: {
    flexDirection: 'row',
    gap: dimensions[3],
    paddingTop: dimensions[4],
  },
  infoText: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  innerWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    gap: dimensions[2],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[5],
  },
  noButton: {
    backgroundColor: colors.primary.blueShadesBlue_11,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.thicker,
    flex: 1,
    justifyContent: 'center',
  },
  noButtonText: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  title: {
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
  wrapper: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
  yesButton: {
    flex: 1,
  },
});
export default SaveYourChangesModal;
