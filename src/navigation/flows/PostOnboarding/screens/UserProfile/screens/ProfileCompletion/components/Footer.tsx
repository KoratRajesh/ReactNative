import { PrimaryButton, Show, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

type Props = {
  onPressSave: () => void;
  onPressSkip: () => void;
  isShowSkipButton: boolean;
  saveButtonLabel?: string;
  isShowSaveButton?: boolean;
  isSaveButtonDisabled?: boolean;
};

const Footer = ({
  onPressSave,
  onPressSkip,
  isShowSaveButton = true,
  isShowSkipButton,
  isSaveButtonDisabled = false,
  saveButtonLabel = 'Save',
}: Props) => {
  return (
    <View style={styles.footerView}>
      <Show when={isShowSaveButton}>
        <PrimaryButton
          isDisabled={isSaveButtonDisabled}
          label={saveButtonLabel}
          onPress={onPressSave}
        />
      </Show>
      <Show when={isShowSkipButton}>
        <Pressable style={styles.skipButton} onPress={onPressSkip}>
          <StyledText style={styles.skipText} variant="b2-m">
            Skip
          </StyledText>
        </Pressable>
      </Show>
    </View>
  );
};

const styles = StyleSheet.create({
  footerView: {
    backgroundColor: colors.common.white,
    elevation: 4,
    gap: dimensions[3],
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[3],
    shadowColor: colors.common.black,
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.1,
    shadowRadius: 8,
  },
  skipButton: {
    alignSelf: 'center',
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[2],
    zIndex: 2,
  },
  skipText: {
    color: colors.primary.yaleBlue,
  },
});

export default Footer;
