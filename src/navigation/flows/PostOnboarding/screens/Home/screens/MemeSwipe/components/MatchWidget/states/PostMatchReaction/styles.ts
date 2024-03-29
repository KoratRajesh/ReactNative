import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  circle: {
    aspectRatio: 1 / 1,
    backgroundColor: colors.breezeBlue2,
    borderColor: colors.breezeBlue5,
    borderRadius: borderRadii['full'],
    borderWidth: borderWidths['thickest'],
    height: dimensions[11],
    overflow: 'hidden',
  },
  title: { flex: 1 },
  wrapper: { alignItems: 'center', flexDirection: 'row' },
});

export default styles;
