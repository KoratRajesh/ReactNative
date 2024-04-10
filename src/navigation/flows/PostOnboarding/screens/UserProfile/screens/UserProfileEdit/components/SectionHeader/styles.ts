import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  heading: { color: colors.vampireBlack },
  newChipWrapper: {
    alignItems: 'center',
    backgroundColor: colors.cinnabarRed,
    borderRadius: 20,
    justifyContent: 'center',
    padding: 2,
    width: 36,
  },
  subHeading: { color: colors.onyxBlue },
  wrapper: { gap: dimensions[1], paddingHorizontal: dimensions[5] },
});

export default styles;
