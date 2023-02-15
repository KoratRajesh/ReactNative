import { StyleSheet } from 'react-native';
import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  fieldsWrapper: {
    gap: dimensions[7],
    paddingBottom: dimensions[8],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingTop: dimensions[5],
  },
  primaryFieldsWrapper: { gap: dimensions[3] },
  scrollIndicatorWrapper: {
    position: 'absolute',
    right: dimensions[3],
    top: dimensions[3],
  },
  wrapper: {
    backgroundColor: colors.white,
    borderRadius: borderRadii['lg'],
    borderWidth: borderWidths['normal'],
    flex: 1,
    overflow: 'hidden',
    position: 'relative',
  },
});

export default styles;
