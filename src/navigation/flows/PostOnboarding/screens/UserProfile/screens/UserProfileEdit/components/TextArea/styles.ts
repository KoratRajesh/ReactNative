import { StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  dimensions,
  textVariants,
} from '@foundation';

const TEXT_STYLE = textVariants['b1-m'];
const NO_OF_LINES = 4;

const styles = StyleSheet.create({
  input: {
    ...TEXT_STYLE,
    height: NO_OF_LINES * TEXT_STYLE.lineHeight,
    marginTop: 0,
    paddingTop: 19 - 19 * 0.75,
  },
  wrapper: {
    borderRadius: borderRadii['xs'],
    borderWidth: borderWidths['thick'],
    gap: dimensions[4],
    padding: dimensions[3],
    width: '100%',
  },
});

export default styles;
