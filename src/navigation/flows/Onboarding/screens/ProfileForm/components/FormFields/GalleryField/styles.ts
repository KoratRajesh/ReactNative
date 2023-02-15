import { StyleSheet } from 'react-native';
import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
} from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  bottomSheetContent: {
    gap: dimensions[4],
    paddingTop: dimensions[7],
  },
  bottomSheetMenu: { gap: dimensions[4] },
  contentWrapper: { gap: dimensions[2] },
  crossIconWrapper: {
    alignItems: 'center',
    aspectRatio: 1 / 1,
    backgroundColor: colors.black,
    borderColor: colors.white,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    height: dimensions[5],
    justifyContent: 'center',
    position: 'absolute',
    right: -dimensions[1],
    top: dimensions[0],
  },
  errorText: { color: colors.cinnabarRed },
  errorWrapper: { gap: dimensions[1] },
  tile: {
    flex: 1,
    position: 'relative',
  },
  tileImage: {
    borderRadius: borderRadii.lg - dimensions[0.5],
    flex: 1,
  },
  wrapper: { gap: dimensions[3] },
});

export default styles;
