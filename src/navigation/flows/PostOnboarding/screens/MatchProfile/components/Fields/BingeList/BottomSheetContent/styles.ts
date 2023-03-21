import { StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@foundation';

const styles = StyleSheet.create({
  contentWrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[5],
  },
  image: {
    aspectRatio: 160 / 220,
    borderColor: colors.chillGrey5,
    borderRadius: borderRadii['xs'],
    borderWidth: borderWidths['normal'],
    width: gridSystem.screenGrid.getWidthByColumns(3),
  },
  title: { color: colors.vampireBlack },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[3],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: dimensions[3],
  },
});

export default styles;
