import { PrimaryButton, StyledText } from '@components';
import { Pressable, StyleSheet, View } from 'react-native';
import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const SaveYourChangesModal = ({
  onPressNo,
  onPressYes,
  isForAddImage,
  onTapClose,
}: {
  onPressNo: () => void;
  onPressYes: () => void;
  isForAddImage: boolean;
  onTapClose: () => void;
}) => {
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.bgWrapper} onPress={onTapClose} />
      <View style={styles.innerWrapper}>
        <StyledText style={styles.title} variant="h3">
          {isForAddImage
            ? `Save photos before adding new ones`
            : `Save your changes?`}
        </StyledText>
        <StyledText style={styles.infoText} variant="b2-m">
          {isForAddImage
            ? `You’ve made changes in current photos. Save them before adding new photos.`
            : `You’ve made changes in photos. Save them before you go back?`}
        </StyledText>
        {isForAddImage ? (
          <View style={styles.buttonWrapperv2}>
            <PrimaryButton
              borderWidth={0}
              label="Save & add more"
              size="md"
              onPress={onPressYes}
            />
            <Pressable style={styles.dontSaveButton} onPress={onPressNo}>
              <StyledText style={styles.noButtonText} variant="b2-m">
                Don’t save
              </StyledText>
            </Pressable>
          </View>
        ) : (
          <View style={styles.buttonWrapper}>
            <Pressable style={styles.noButton} onPress={onPressNo}>
              <StyledText style={styles.noButtonText}>Don’t save</StyledText>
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
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.8,
  },
  buttonWrapper: {
    flexDirection: 'row',
    gap: dimensions[3],
    paddingTop: dimensions[3],
  },
  buttonWrapperv2: {
    gap: dimensions[2],
    paddingTop: dimensions[3],
  },
  dontSaveButton: {
    padding: dimensions[1],
  },
  infoText: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  innerWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    gap: dimensions[3],
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[6],
  },
  noButton: {
    backgroundColor: colors.primary.blueShadesBlue_11,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    flex: 1,
    justifyContent: 'center',
  },
  noButtonText: {
    color: colors.primary.yaleBlue,
    textAlign: 'center',
  },
  title: {
    color: colors.typography.vampireBlack,
    textAlign: 'center',
  },
  wrapper: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: dimensions[10],
  },
  yesButton: {
    flex: 1,
  },
});
export default SaveYourChangesModal;
