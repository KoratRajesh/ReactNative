import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors } from '@foundation';

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.common.white,
    borderColor: colors._newColors.divider.dividerBlueDiv,
    borderRadius: borderRadii['md'],
    borderStyle: 'dashed',
    borderWidth: borderWidths.thicker,
    height: '100%',
    justifyContent: 'center',
    position: 'relative',
  },
});

export default styles;
