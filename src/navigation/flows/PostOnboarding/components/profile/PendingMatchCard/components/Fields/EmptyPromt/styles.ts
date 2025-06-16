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
  quoteImage: {
    height: dimensions[6],
    position: 'absolute',
    resizeMode: 'contain',
    right: dimensions[2],
    top: -dimensions[3],
    width: dimensions[8],
  },
  title: { color: colors.typography.onyx, flex: 1 },
});

export default styles;
