import { StyleSheet } from 'react-native';

import { borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  innerWrapper: {
    alignItems: 'center',
    borderColor: colors.greenShades.greenDull1,
    borderRadius: dimensions[2],
    borderStyle: 'dashed',
    borderWidth: borderWidths.normal,
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: dimensions[4],
  },
  title: { color: colors.typography.onyx },
});

export default styles;
