import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  description: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  header: {
    textAlign: 'center',
  },
  headerWrapper: {
    alignItems: 'center',
    gap: dimensions[2],
  },
  iconWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: dimensions[2],
  },
  infoIcon: {
    aspectRatio: 1,
    height: dimensions[10],
  },
  listContainer: {
    gap: dimensions[2],
    marginTop: dimensions[2],
    paddingHorizontal: dimensions[2],
  },
  listText: {
    color: colors.typography.onyx,
    flex: 1,
    textAlign: 'center',
  },
  wrapper: {
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
