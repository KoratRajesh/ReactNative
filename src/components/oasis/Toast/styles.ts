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
    width: dimensions[9],
  },
  label: {
    color: colors._newColors.common.black,
    flex: 1,
  },
  wrapper: {
    alignItems: 'center',
    borderColor: colors._newColors.common.black,
    borderWidth: borderWidths.normal,
    flexDirection: 'row',
    gap: dimensions[3],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
  },
});

export default styles;
