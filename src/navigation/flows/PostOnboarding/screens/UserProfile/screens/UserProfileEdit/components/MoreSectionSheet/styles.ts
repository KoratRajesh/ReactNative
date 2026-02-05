import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  chipInside: {
    alignItems: 'center',
    borderRadius: borderRadii.full,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: dimensions[2],
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1.5],
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: dimensions[4],
    justifyContent: 'center',
  },
  header: {
    textAlign: 'center',
  },
  headerWrapper: {
    gap: dimensions[2],
  },
  icon: {
    height: dimensions[5],
    width: dimensions[5],
  },
  listWrapper: { gap: 20, marginBottom: dimensions[2] },
  subtitle: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  tile: { flexDirection: 'row', gap: dimensions[3] },
  wrapper: {
    gap: dimensions[6],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[1],
  },
});

export default styles;
