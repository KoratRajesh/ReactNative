import { StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
  textVariants,
} from '@foundation';

const TEXT_STYLE = textVariants['b1-m'];
const NO_OF_LINES = 4;

const styles = StyleSheet.create({
  input: {
    ...TEXT_STYLE,
    justifyContent: 'flex-start',
    marginTop: 0,
    minHeight: NO_OF_LINES * TEXT_STYLE.lineHeight,
    paddingTop: 0,
  },
  label: { color: colors._newColors.others.trexPurple },
  labelWrapper: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: borderRadii['xs'],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  wrapper: {
    backgroundColor: colors._newColors.primary.blueShadesBlue_10,
    borderColor: colors._newColors.primary.yaleBlue,
    borderRadius: borderRadii['xs'],
    borderWidth: borderWidths['thick'],
    gap: dimensions[4],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingVertical: dimensions[5],
    width: '100%',
  },
});

export default styles;
