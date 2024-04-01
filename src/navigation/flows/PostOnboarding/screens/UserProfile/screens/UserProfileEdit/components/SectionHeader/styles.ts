import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  heading: { color: colors.vampireBlack },
  subHeading: { color: colors.onyxBlue },
  wrapper: { gap: dimensions[1], paddingHorizontal: dimensions[5] },
});

export default styles;
