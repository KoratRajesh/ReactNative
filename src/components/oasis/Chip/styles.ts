import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  button: { position: 'relative' },
  contentWrapper: {
    alignItems: 'center',
    borderRadius: borderRadii.sm,
    height: dimensions[9],
    justifyContent: 'center',
    paddingHorizontal: dimensions[3],
  },
  shadow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.black,
    borderRadius: borderRadii.sm,
  },
  stack: { alignItems: 'center' },
});

export default styles;
