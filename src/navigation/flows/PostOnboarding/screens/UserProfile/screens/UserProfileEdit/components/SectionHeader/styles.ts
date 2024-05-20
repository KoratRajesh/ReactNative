import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  heading: { color: colors._newColors.typography.vampireBlack },
  newChipWrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.semantics.cinnamonRed,
    borderRadius: 20,
    justifyContent: 'center',
    padding: 2,
    width: 36,
  },
  subHeading: { color: colors._newColors.typography.onyx },
  wrapper: { gap: dimensions[2] },
});

export default styles;
