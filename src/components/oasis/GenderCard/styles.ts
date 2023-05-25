import { StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    borderRadius: borderRadii.sm,
    gap: dimensions[1],
    height: dimensions[9],
    justifyContent: 'center',
    paddingHorizontal: dimensions[3],
  },
  container1: {
    alignItems: 'center',
    borderRadius: borderRadii.sm,
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  image: {
    backgroundColor: colors.transparent,
    height: dimensions[13],
    marginTop: dimensions[2.5],
    width: dimensions[13],
  },
  pressable: { flex: 1 },
  text: { marginBottom: dimensions[2.5], marginTop: dimensions[1] },
});

export { styles };
