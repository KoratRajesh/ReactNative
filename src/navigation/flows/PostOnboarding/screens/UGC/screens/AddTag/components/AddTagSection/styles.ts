import { colors, dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  addTagMetaText: {
    color: colors.onyxBlue,
    marginBottom: dimensions[3],
  },
  addTagSection: {
    flexDirection: 'column',
    gap: dimensions[2],
    justifyContent: 'flex-start',
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
  chipWrapper: { maxWidth: dimensions[22] },
});

export { styles };
