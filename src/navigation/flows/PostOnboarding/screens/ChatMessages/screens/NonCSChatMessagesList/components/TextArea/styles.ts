import { StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  textVariants,
} from '@foundation';

const TEXT_STYLE = textVariants['b1-m'];
const NO_OF_LINES = 4;

const styles = StyleSheet.create({
  input: {
    ...TEXT_STYLE,
    height: NO_OF_LINES * TEXT_STYLE.lineHeight,
    justifyContent: 'flex-start',
    lineHeight: TEXT_STYLE.lineHeight,
    marginTop: 0,
    minHeight: dimensions[3],
    paddingTop: 0,
  },
  label: { color: colors.others.trexPurple },
  labelWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii['xs'],
    paddingHorizontal: dimensions[3],
    paddingVertical: dimensions[2],
  },
  wrapper: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii['xs'],
    borderWidth: borderWidths['thick'],
    gap: dimensions[4],
    padding: dimensions[3],
    width: '100%',
  },
});

export default styles;
