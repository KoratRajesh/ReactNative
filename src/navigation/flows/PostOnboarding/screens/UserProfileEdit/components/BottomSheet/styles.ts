import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  backdrop: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.black,
  },
  handle: {
    backgroundColor: colors.lilacPurpleExtraLight,
    height: dimensions[1.5],
    marginTop: dimensions[2],
    width: dimensions[15],
  },
});

export default styles;
