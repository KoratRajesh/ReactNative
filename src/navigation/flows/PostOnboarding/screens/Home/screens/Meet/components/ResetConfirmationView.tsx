import { borderRadii, colors, dimensions } from '@foundation';
import { RefreshIcon, StyledText } from '@components';
import { Pressable, StyleSheet, View } from 'react-native';
import { convertBase100ToHex } from '@utils';
import { memo } from 'react';

const ResetConfirmationView = ({
  onPressCancel,
  onPressConfirm,
}: {
  onPressCancel: () => void;
  onPressConfirm: () => void;
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <RefreshIcon color={colors.typography.blueDisabled} size={32} />
      </View>
      <View style={styles.textContainer}>
        <StyledText style={styles.title} variant="h3">
          Reset voice data?
        </StyledText>
        <StyledText style={styles.infoText} variant="b2-m">
          It will be erased permanently. You can always restart the conversation
          with Riya.
        </StyledText>
      </View>
      <View style={styles.options}>
        <Pressable style={styles.option} onPress={onPressCancel}>
          <StyledText style={styles.optionText}>Cancel</StyledText>
        </Pressable>
        <Pressable style={styles.option} onPress={onPressConfirm}>
          <StyledText style={styles.optionText}>Yes, reset</StyledText>
        </Pressable>
      </View>
    </View>
  );
};

export default memo(ResetConfirmationView);

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    gap: dimensions[6],
    overflow: 'hidden',
    padding: dimensions[4],
  },
  iconContainer: {
    alignItems: 'center',
    aspectRatio: 1,
    backgroundColor: colors.primary.blueShadesBlue_11 + convertBase100ToHex(8),
    borderRadius: borderRadii.full,
    height: dimensions[15],
    justifyContent: 'center',
    transform: [{ rotate: '90deg' }],
  },
  infoText: {
    color: colors.background.arcticBlue,
    textAlign: 'center',
  },
  option: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.full,
    flex: 1,
    height: dimensions[9],
    justifyContent: 'center',
  },
  optionText: {
    color: colors.primary.yaleBlue,
    textAlign: 'center',
  },
  options: {
    flexDirection: 'row',
    gap: dimensions[3],
    justifyContent: 'space-between',
    marginTop: dimensions[3],
  },
  textContainer: { gap: dimensions[3] },
  title: {
    color: colors.common.white,
    textAlign: 'center',
  },
});
