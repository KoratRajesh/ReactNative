import { StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  hContainer: {
    alignItems: 'center',
    borderRadius: borderRadii.xs,
    flexDirection: 'row',
    gap: dimensions[1],
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[3],
  },
  hImage: {
    aspectRatio: 1 / 1,
    backgroundColor: colors.common.transparent,
    width: dimensions[5],
  },
  pressable: { flex: 1 },
  text: {
    color: colors.typography.vampireBlack,
    textAlign: 'left',
  },
  vContainer: {
    alignItems: 'center',
    borderRadius: borderRadii.sm,
    gap: dimensions[2],
    justifyContent: 'center',
    paddingBottom: dimensions[3],
  },
  vImage: {
    aspectRatio: 1 / 1,
    backgroundColor: colors.common.transparent,
    marginTop: dimensions[2.5],
    width: dimensions[13],
  },
});

export { styles };
