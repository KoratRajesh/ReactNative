import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  countryCodeWrapper: {
    backgroundColor: colors.chalkPurple,
    borderRadius: borderRadii['2xs'],
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
  },
  dogeContainer: {
    gap: dimensions[7],
    padding: dimensions[5],
  },
  inputField: { paddingHorizontal: dimensions[2] },
});

export default styles;
