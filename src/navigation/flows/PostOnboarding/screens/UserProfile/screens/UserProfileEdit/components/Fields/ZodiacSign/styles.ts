import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  dontShowText: { color: colors.typography.onyx, flex: 1 },
  dontShowWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
  },
  headerIconWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  },
  headerWrapper: {
    flexDirection: 'row',
    gap: dimensions[2],
    justifyContent: 'space-between',
  },
  subsignIcon: {
    height: dimensions[4],
    width: dimensions[4],
  },
  sunsignTitle: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  wrapper: {
    gap: dimensions[5],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[1],
  },
});

export default styles;
