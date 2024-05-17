import { StyleSheet } from 'react-native';

import { borderRadii, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.common.white,
    borderRadius: borderRadii['md'],
    flexDirection: 'row',
    gap: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[3],
  },
});

export default styles;
