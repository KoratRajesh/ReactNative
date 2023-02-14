import { StyleSheet } from 'react-native';
import {
  borderRadii,
  colors,
  dimensions,
  gridSystem,
  stroke,
} from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  deleteOption: { color: colors.cinnabarRed },
  divider: {
    backgroundColor: colors.chillGrey2,
    height: stroke['md'],
    width: '100%',
  },
  option: { color: colors.vampireBlack },
  optionWrapper: {
    alignItems: 'center',
    paddingVertical: dimensions[4],
  },
  question: {
    color: colors.onyx,
    textAlign: 'center',
  },
  questionWrapper: {
    backgroundColor: colors.chillGrey2,
    borderRadius: borderRadii['sm'],
    padding: dimensions[3],
  },
  wrapper: {
    gap: dimensions[2],
    paddingBottom: dimensions[4],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingTop: dimensions[5],
  },
});

export default styles;
