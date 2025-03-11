import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  alertWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.md,
    gap: dimensions[6],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[5],
  },
  background: { flex: 1 },
  backgroundWrapper: { ...StyleSheet.absoluteFillObject },
  contentWrapper: {
    paddingHorizontal: dimensions[5],
  },
  infoWrapper: { gap: dimensions[3] },
  wrapper: {
    flex: 1,
    justifyContent: 'center',
  },
});

export { styles };
