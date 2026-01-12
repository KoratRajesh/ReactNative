import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_11,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii['md'],
    borderWidth: borderWidths.normal,
    flexDirection: 'row',
    gap: dimensions[4],
  },
});

export default styles;
