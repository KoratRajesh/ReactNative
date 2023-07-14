import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  addChip: { maxWidth: dimensions[22] },
  addTagMetaText: {
    color: colors.onyxBlue,
    marginBottom: dimensions[3],
  },
  addTagSection: {
    flexDirection: 'column',
    gap: dimensions[2],
    justifyContent: 'flex-start',
  },
  chipWrapper: { flexDirection: 'row', flexWrap: 'wrap', gap: dimensions[3] },
});

export { styles };
