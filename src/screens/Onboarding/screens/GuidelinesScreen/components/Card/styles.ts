import { StyleSheet } from 'react-native';

import { borderRadii, borderWidths, colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    borderColor: colors.black,
    borderTopWidth: borderWidths.normal,
    height: dimensions[15],
    justifyContent: 'center',
    width: '100%',
  },
  contentWrapper: {
    backgroundColor: colors.white,
    borderTopLeftRadius: borderRadii.lg,
    borderTopRightRadius: borderRadii.lg,
  },
  contentWrapperWithoutButton: { borderRadius: borderRadii.lg },
  label: { color: colors.vampireBlack },
  wrapper: {
    borderColor: colors.black,
    borderRadius: borderRadii.lg,
    borderWidth: borderWidths.normal,
    overflow: 'visible',
    position: 'relative',
    width: '100%',
  },
});

export default styles;
