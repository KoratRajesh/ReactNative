import {
  borderRadii,
  colors,
  dimensions,
  gridSystem,
  stroke,
} from '@foundation';
import { StyleSheet } from 'react-native';
const styles = StyleSheet.create({
  bottomSheet: {
    backgroundColor: colors._newColors.common.white,
    flexDirection: 'column',
    gap: dimensions[5],
    paddingBottom: dimensions[10],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[5],
  },
  buttonWrapper: {
    bottom: 24,
    left: 0,
    minHeight: dimensions[13],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    position: 'absolute',
    right: 0,
  },
  contentWrapper: {
    flex: 1,
    flexDirection: 'column',
    gap: dimensions[5],
  },
  deleteOption: { color: colors._newColors.semantics.cinnamonRed },
  divider: {
    backgroundColor: colors._newColors.monoVariants.chillGrey_2,
    height: stroke['md'],

    marginHorizontal: dimensions[5],
  },
  innerWrapper: {
    flexDirection: 'column',
    gap: dimensions[6],
  },
  metaText: {
    gap: dimensions[2],
  },
  option: { color: colors._newColors.typography.vampireBlack },
  optionWrapper: {
    alignItems: 'center',
    paddingVertical: dimensions[5],
  },
  tagline: {
    alignItems: 'center',
    backgroundColor: colors._newColors.others.paleBlue,
    borderRadius: dimensions[3],
    flexDirection: 'row',
    gap: dimensions[2],
    padding: dimensions[3],
  },
  taglineImage: {
    height: dimensions[7],
    width: dimensions[7],
  },
  text: {
    color: colors._newColors.typography.onyx,
  },
  tile: {
    flex: 1,
    position: 'relative',
  },
  tileImage: {
    borderRadius: borderRadii.lg - dimensions[0.5],
    flex: 1,
  },
});

export { styles };
