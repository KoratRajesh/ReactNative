import { StyleSheet } from 'react-native';

import { borderRadii, dimensions } from '@foundation';

const styles = StyleSheet.create({
  addRow: { gap: dimensions[2] },
  wrapper: {
    alignItems: 'center',
    borderRadius: borderRadii['lg'],
    flexDirection: 'row',
    gap: dimensions[1],
    height: dimensions[5],
    justifyContent: 'center',
    paddingHorizontal: dimensions[2],
  },
});

export default styles;
