import { PrimaryButton, Show, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

type Props = {
  onPressSave: () => void;
  onPressSkip: () => void;
  isShowSaveButton: boolean;
  isShowSkipButton: boolean;
};

const Footer = ({
  onPressSave,
  onPressSkip,
  isShowSaveButton,
  isShowSkipButton,
}: Props) => {
  return (
    <View style={styles.footerView}>
      <Show when={isShowSaveButton}>
        <PrimaryButton borderWidth={0} label="Save" onPress={onPressSave} />
      </Show>
      <Show when={isShowSkipButton}>
        <Pressable style={styles.skipButton} onPress={onPressSkip}>
          <StyledText variant="h3">Skip</StyledText>
        </Pressable>
      </Show>
    </View>
  );
};

const styles = StyleSheet.create({
  footerView: {
    backgroundColor: colors.common.white,
    elevation: 4,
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
    padding: dimensions[1],
    zIndex: 2,
  },
});

export default Footer;
