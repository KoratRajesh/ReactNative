import { StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@foundation';

const styles = StyleSheet.create({
  background: { flex: 1 },
  backgroundWrapper: { ...StyleSheet.absoluteFillObject },
  carouselWrapper: {
    aspectRatio: 350 / 520,
    width: '100%',
  },
  tileImage: {
    borderColor: colors._newColors.monoVariants.chillGrey_5,
    borderRadius: borderRadii['lg'],
    borderWidth: borderWidths['normal'],
    flex: 1,
    width: '100%',
  },
  tileTitle: { color: colors._newColors.common.white },
  tileWrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[2],
    width: '100%',
  },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[5],
    justifyContent: 'center',
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
