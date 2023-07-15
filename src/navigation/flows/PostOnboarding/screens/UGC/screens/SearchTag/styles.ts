import { StyleSheet } from 'react-native';
import { colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  addTagMetaText: {
    color: colors.onyxBlue,
    marginBottom: dimensions[3],
  },
  addTagSection: {
    flexDirection: 'column',
    gap: dimensions[2],
    justifyContent: 'flex-start',
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    justifyContent: 'space-between',
    marginBottom: dimensions[3],
    paddingBottom: dimensions[3],
  },
  searchView: {
    gap: dimensions[4.5],
  },
  wrapper: {
    flex: 1,
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
});

export { styles };
