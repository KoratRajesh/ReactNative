import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  chatNewImage: {
    alignSelf: 'center',
    aspectRatio: 1,
    height: 40,
  },
  contentWrapper: {
    alignItems: 'center',
    gap: dimensions[5],
    paddingHorizontal: dimensions[5],
  },
  image: {
    aspectRatio: 72 / 74,
    height: dimensions[19],
  },
  label: {
    color: colors._newColors.typography.onyx,
    textAlign: 'center',
  },
  text: {
    color: colors._newColors.typography.tDisabled,
    textAlign: 'center',
  },
  wrapper: {
    gap: dimensions[4],
    paddingVertical: dimensions[2],
  },
});

export default styles;
