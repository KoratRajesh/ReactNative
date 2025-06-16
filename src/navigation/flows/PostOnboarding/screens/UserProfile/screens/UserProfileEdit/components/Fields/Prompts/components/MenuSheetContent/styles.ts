import { StyleSheet } from 'react-native';

import {
  borderRadii,
  colors,
  dimensions,
  gridSystem,
  stroke,
} from '@foundation';

const styles = StyleSheet.create({
  deleteOption: { color: colors.semantics.cinnamonRed },
  deleteOptionText: { color: colors.semantics.cinnamonRed },
  divider: {
    backgroundColor: colors.background.arcticBlue,
    height: stroke['md'],
    width: '100%',
  },
  option: { color: colors.typography.vampireBlack },
  optionWrapper: {
    alignItems: 'center',
    paddingVertical: dimensions[4],
  },
  question: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  questionWrapper: {
    backgroundColor: colors.monoVariants.chillGrey_2,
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
