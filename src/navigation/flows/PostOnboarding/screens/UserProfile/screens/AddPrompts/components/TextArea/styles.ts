import { StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  dimensions,
  textVariants,
} from '@foundation';

const TEXT_STYLE = textVariants['b1'];

const styles = StyleSheet.create({
  input: {
    ...TEXT_STYLE,
    // lineHeight: 24,
  },
  wrapper: {
    borderRadius: borderRadii['xs'],
    borderWidth: borderWidths['thick'],
    gap: dimensions[1],
    padding: dimensions[3],
    width: '100%',
  },
});

export default styles;
