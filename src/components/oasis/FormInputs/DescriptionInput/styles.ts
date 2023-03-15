import { StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  textVariants,
} from '@foundation';

const inputTextVariant = textVariants['b1'];

const styles = StyleSheet.create({
  input: {
    ...inputTextVariant,
    flex: 1,
    minHeight: inputTextVariant.lineHeight * 3,
    paddingBottom: 0,
    paddingTop: 0,
  },
  wrapper: {
    alignItems: 'flex-end',
    borderColor: colors.lilacPurple,
    borderRadius: borderRadii['xs'],
    borderWidth: borderWidths['thick'],
    flexDirection: 'row',
    gap: dimensions[3],
    padding: dimensions[4],
  },
});

export default styles;
