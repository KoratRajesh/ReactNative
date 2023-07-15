import { dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrapper: { alignItems: 'flex-end' },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    justifyContent: 'space-between',
    marginBottom: dimensions[3],
    paddingBottom: dimensions[3],
  },
  innerWrapper: {
    gap: dimensions[8],
  },
  leaves: {
    height: dimensions[5],
    width: dimensions[2],
  },
  metaTextView: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  searchSection: {
    gap: dimensions[4],
  },
  searchView: {
    gap: dimensions[4.5],
  },
  textIcon: { alignSelf: 'center' },
  titleView: { flexDirection: 'row', justifyContent: 'center' },
  wrapper: {
    flex: 1,
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
});

export { styles };
