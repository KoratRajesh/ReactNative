import { StyleSheet } from 'react-native';

import {
  borderRadii,
  colors,
  dimensions,
  gridSystem,
  stroke,
} from '@foundation';

const styles = StyleSheet.create({
  deleteOption: { color: colors._newColors.semantics.cinnamonRed },
  divider: {
    backgroundColor: colors._newColors.divider.dividerWhiteDiv,
    height: stroke['md'],
    width: '100%',
  },
  option: { color: colors._newColors.typography.vampireBlack },
  optionWrapper: {
    alignItems: 'center',
    paddingVertical: dimensions[4],
  },
  question: {
    color: colors._newColors.typography.onyx,
    textAlign: 'center',
  },
  questionWrapper: {
    backgroundColor: colors._newColors.monoVariants.chillGrey_2,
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
