import { StyleSheet } from 'react-native';
import {
  borderRadii,
  borderWidths,
  dimensions,
  gridSystem,
} from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  imageWrapper: {
    alignItems: 'center',
    aspectRatio: 1 / 1,
    height: '100%',
    justifyContent: 'center',
  },
  row: {
    width: '100%',
  },
  wrapper: {
    alignItems: 'center',
    borderRadius: borderRadii.zero,
    borderWidth: borderWidths.zero,
    flexDirection: 'row',
    gap: dimensions[3],
    height: dimensions[20] + dimensions[0.5],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingVertical: dimensions[5],
  },
});

export default styles;
