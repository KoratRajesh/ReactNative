import { StyleSheet } from 'react-native';

import { borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  image: {
    aspectRatio: 1 / 1,
    height: dimensions[7],
  },
  imageWrapper: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    aspectRatio: 1 / 1,
    justifyContent: 'center',
    // TODO: Replace with gap when gap support is available.
    marginRight: dimensions[3],
    width: dimensions[9],
  },
  label: {
    color: colors.black,
    flex: 1,
  },
  wrapper: {
    alignItems: 'center',
    borderColor: colors.black,
    borderWidth: borderWidths['normal'],
    flexDirection: 'row',
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
  },
});

export default styles;
