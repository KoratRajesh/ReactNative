import { StyleSheet } from 'react-native';

import { borderRadii, colors } from '@foundation';

const styles = StyleSheet.create({
  contentWrapper: {
    alignItems: 'center',
    alignSelf: 'flex-start',
    borderRadius: borderRadii.lg,
    justifyContent: 'center',
  },
  shadow: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors._newColors.common.black,
    borderRadius: borderRadii.lg,
  },
});

export default styles;
