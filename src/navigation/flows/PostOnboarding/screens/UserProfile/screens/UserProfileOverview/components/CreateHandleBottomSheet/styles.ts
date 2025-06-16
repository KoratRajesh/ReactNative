import { dimensions } from '@foundation';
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
  headerText: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  headerWrap: {
    alignItems: 'center',
  },
  innerWrapper: {
    gap: dimensions[6],
  },
  leaves: {
    aspectRatio: 192 / 25,
    height: dimensions[6],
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
  wrapper: {
    flex: 1,
    paddingHorizontal: dimensions[5],
  },
});

export { styles };
