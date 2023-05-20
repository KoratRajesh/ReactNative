import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const EXPERIMENTAL_SELECTED_THUMB_COLOR = '#1576B8';

const styles = StyleSheet.create({
  experimentalSelectedThumb: { borderColor: EXPERIMENTAL_SELECTED_THUMB_COLOR },
  experimentalUnselectedThumb: { borderColor: colors.philippineGray },
  thumb: {
    aspectRatio: 1 / 1,
    backgroundColor: colors.pompeiiGrey,
    borderColor: colors.vampireBlack,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.thick,
    width: dimensions[5],
  },
});

export default styles;
