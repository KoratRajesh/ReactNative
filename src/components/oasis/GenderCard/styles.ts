import { StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    borderRadius: borderRadii.sm,
    gap: dimensions[2],
    justifyContent: 'center',
    paddingBottom: dimensions[3],
  },
  image: {
    aspectRatio: 1 / 1,
    backgroundColor: colors.common.transparent,
    marginTop: dimensions[2.5],
    width: dimensions[13],
  },
  pressable: { flex: 1 },
  text: {
    textAlign: 'left',
  },
});

export { styles };
