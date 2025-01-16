import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  heading: { color: colors.typography.vampireBlack },
  subHeading: { color: colors.typography.onyx },
  wrapper: { gap: dimensions[2] },
});

export default styles;
