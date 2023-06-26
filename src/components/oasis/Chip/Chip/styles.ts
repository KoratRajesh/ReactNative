import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  button: { position: 'relative' },
  contentWrapper: {
    alignItems: 'center',
    borderRadius: borderRadii.lg,
    gap: dimensions[1],
    height: dimensions[9],
    justifyContent: 'center',
    paddingHorizontal: dimensions[3],
  },
  shadow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.black,
    borderRadius: borderRadii.lg,
  },
});

export default styles;
