import { StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  textVariants,
} from '@foundation';

const TEXT_STYLE = textVariants['b1-m'];
const NO_OF_LINES = 3;

const styles = StyleSheet.create({
  iconView: {
    alignItems: 'flex-end',
  },
  input: {
    ...TEXT_STYLE,
    marginTop: 0,
    maxHeight: (NO_OF_LINES + 1) * TEXT_STYLE.lineHeight,
    minHeight: NO_OF_LINES * TEXT_STYLE.lineHeight,
    paddingTop: 19 - 19 * 0.75,
  },
  label: { color: colors._newColors.others.trexPurple },
  labelWrapper: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: borderRadii['xs'],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  wrapper: {
    // backgroundColor: colors._newColors.primary.blueShadesBlue_10,
    borderColor: colors._newColors.primary.yaleBlue,
    borderRadius: borderRadii['xs'],
    borderWidth: borderWidths['thick'],
    gap: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
    width: '100%',
  },
});

export default styles;
