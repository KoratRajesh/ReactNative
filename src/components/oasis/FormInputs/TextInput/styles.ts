import { Platform, StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  textVariants,
} from '@foundation';

const styles = StyleSheet.create({
  input: {
    ...textVariants.b1,
    alignItems: 'center',
    backgroundColor: colors.transparent,
    flex: 1,
    justifyContent: 'center',
    lineHeight: textVariants.b1.fontSize + dimensions[0.5],
    padding: 0,
    textAlignVertical: 'center',
    ...(Platform.OS === 'web' && { outlineWidth: 0 }),
  },
  wrapper: {
    alignItems: 'stretch',
    borderRadius: borderRadii['xs'],
    borderWidth: borderWidths.thick,
    gap: dimensions[2.5],
    height: dimensions[11],
    justifyContent: 'center',
    paddingHorizontal: dimensions[4],
  },
});

export default styles;
