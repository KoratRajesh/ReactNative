import { StyleSheet } from 'react-native';
import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@schmoozedating/oasis/foundation';

const innerRingColor = '#C8ECF7';
const outerRingColor = '#C8ECF78A';

const styles = StyleSheet.create({
  contentWrapper: {
    alignItems: 'center',
    gap: dimensions[7],
    width: '100%',
  },
  description: { textAlign: 'center' },
  innerWrapper: {
    flex: 1,
    justifyContent: 'space-between',
  },
  locationDisk: {
    aspectRatio: 1 / 1,
    backgroundColor: colors.white,
    borderColor: colors.black,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.thicker,
    height: undefined,
    width: '100%',
  },
  locationDiskWrapper: {
    width:
      gridSystem.screenGrid.getWidthByColumns(6) -
      gridSystem.screenGrid.getWidthByColumns(2),
  },
  locationRing: {
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.thicker * 1.08,
    padding: dimensions[3],
  },
  locationRingInner: { borderColor: innerRingColor },
  locationRingOuter: { borderColor: outerRingColor },
  logo: {
    aspectRatio: 172 / 48,
    height: dimensions[12],
  },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[13],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
