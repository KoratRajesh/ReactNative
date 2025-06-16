import { colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  chipsWrapper: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: dimensions[3],
  },
  header: {
    gap: dimensions[2],
  },
  headerDescription: {
    color: colors.typography.onyx,
  },
  headerIcon: {
    aspectRatio: 1,
    height: dimensions[4],
  },
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },
  inputWrapper: {
    gap: dimensions[5],
    height: 50,
    marginBottom: 12,
    width: '100%',
  },
  saveButton: { alignItems: 'center', flexDirection: 'row', gap: 8 },
  saveDisabledText: { color: colors.typography.blueDisabled },
  saveText: { color: colors.primary.yaleBlue },
  suggestionContainer: { gap: dimensions[2] },
  verticalDivider: {
    backgroundColor: colors.divider.dividerBlueDiv,
    height: 24,
    width: 1.2,
  },
  wrapper: {
    gap: 16,
    paddingHorizontal: 20,
  },
});

export default styles;
