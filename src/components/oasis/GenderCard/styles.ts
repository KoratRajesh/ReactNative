import { StyleSheet } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    borderRadius: borderRadii.sm,
    justifyContent: 'center',
  },
  image: {
    aspectRatio: 1 / 1,
    backgroundColor: colors._newColors.common.transparent,
    marginTop: dimensions[2.5],
    width: dimensions[13],
  },
  pressable: { flex: 1 },
  text: {
    paddingBottom: dimensions[2.5],
    paddingTop: dimensions[1],
    textAlign: 'left',
  },
});

export { styles };
