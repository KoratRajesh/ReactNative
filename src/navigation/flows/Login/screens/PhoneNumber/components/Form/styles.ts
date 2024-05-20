import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const TEXT_COLOR = '#0B466D';

const styles = StyleSheet.create({
  contentWrapper: { gap: dimensions[4] },
  loginInfoWrapper: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: 8,
    padding: 8,
  },
  textWrapper: {
    color: TEXT_COLOR,
  },
  wrapper: { gap: dimensions[7] },
});

export default styles;
