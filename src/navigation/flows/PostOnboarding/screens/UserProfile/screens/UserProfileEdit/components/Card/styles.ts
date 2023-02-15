import { StyleSheet } from 'react-native';
import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  detailWrapper: { marginBottom: dimensions[7] },
  formWrapper: {
    gap: dimensions[7],
    paddingBottom: dimensions[10],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingTop: dimensions[5],
  },
  primaryDetailsWrapper: { gap: dimensions[3] },
  scrollIndicatorWrapper: {
    position: 'absolute',
    right: dimensions[3],
    top: dimensions[3],
  },
  wrapper: {
    backgroundColor: colors.white,
    borderColor: colors.vampireBlack,
    borderRadius: borderRadii['lg'],
    borderWidth: borderWidths['normal'],
    flex: 1,
    overflow: 'hidden',
  },
});

export default styles;
