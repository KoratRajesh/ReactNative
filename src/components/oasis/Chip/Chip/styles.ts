import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  contentWrapper: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: borderRadii.lg,
    // gap: dimensions[1],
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
