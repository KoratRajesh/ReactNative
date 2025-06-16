import { StyleSheet } from 'react-native';

import { dimensions, textVariants } from '@foundation';

const styles = StyleSheet.create({
  insideWrapper: {
    flex: 1,
  },
  percentText: { lineHeight: textVariants['b2-m'].fontSize },
  wrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    marginHorizontal: dimensions[5],
  },
});

export default styles;
