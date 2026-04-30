import { colors, dimensions } from '@foundation';
import { ReloadIcon, StyledText } from '@components';
import { FeedbackIcon } from '@components';
import { Pressable, StyleSheet, View } from 'react-native';
import { memo } from 'react';

const MeetSettingOptionView = ({
  onPressReset,
  onPressFeedback,
  isResetEnable,
}: {
  onPressReset: () => void;
  onPressFeedback: () => void;
  isResetEnable: boolean;
}) => {
  return (
    <View style={styles.container}>
      <StyledText style={styles.title} variant="b1">
        Matchmaker settings
      </StyledText>
      <View style={styles.options}>
        <Pressable
          style={styles.option}
          onPress={isResetEnable ? onPressReset : undefined}
        >
          <ReloadIcon
            color={isResetEnable ? colors.common.white : colors.typography.onyx}
            size={16}
          />
          <StyledText
            style={
              isResetEnable ? styles.optionText : styles.disabledOptionText
            }
          >
            Reset Matchmaker voice data
          </StyledText>
        </Pressable>
        <View style={styles.divider} />
        <Pressable style={styles.option} onPress={onPressFeedback}>
          <FeedbackIcon color={colors.common.white} size={16} />
          <StyledText style={styles.optionText}>Give feedback</StyledText>
        </Pressable>
      </View>
      <View style={styles.disclaimerContainer}>
        <StyledText style={styles.disclaimerText} variant="c1-m">
          Schmooze AI may not be 100% accurate
        </StyledText>
      </View>
    </View>
  );
};

export default memo(MeetSettingOptionView);

const styles = StyleSheet.create({
  container: {
    paddingBottom: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[5],
  },
  disabledOptionText: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  disclaimerContainer: {
    alignItems: 'center',
    marginTop: 12,
  },
  disclaimerText: {
    backgroundColor: colors.someWhatBlack,
    borderRadius: dimensions[3],
    color: colors.typography.typoSecondary,
    padding: dimensions[2],
  },
  divider: {
    backgroundColor: colors.primary.blueShadesBlue_1,
    height: 1,
  },
  option: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 8,
    paddingVertical: dimensions[2],
  },
  optionText: {
    color: colors.common.white,
    textAlign: 'center',
  },
  options: { gap: dimensions[2], marginTop: dimensions[3] },
  title: {
    color: colors.typography.blueDisabled_2,
    textAlign: 'center',
  },
});
