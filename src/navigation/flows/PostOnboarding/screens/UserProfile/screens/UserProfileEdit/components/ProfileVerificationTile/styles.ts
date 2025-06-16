import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  helperText: { color: colors.typography.onyx },
  icon: {
    alignSelf: 'flex-start',
    aspectRatio: 1,
    height: 24,
  },
  retryWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    marginLeft: 'auto',
  },
  topRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    width: '100%',
  },
  wrapper: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii['sm'],
    gap: dimensions[2],
    padding: dimensions[3],
  },
});

export default styles;
