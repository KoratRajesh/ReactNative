import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors } from '@foundation';

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii['sm'],
    borderStyle: 'dashed',
    borderWidth: borderWidths.normal,
    height: '100%',
    justifyContent: 'center',
    position: 'relative',
  },
});

export default styles;
