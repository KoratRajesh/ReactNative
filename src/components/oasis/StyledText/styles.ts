import { StyleSheet } from 'react-native';

import { colors } from '@foundation';

const styles = StyleSheet.create({
  gradientTextContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { color: colors.common.black },
  transparentText: {
    backgroundColor: colors.common.transparent,
    color: colors.common.transparent,
  },
});

export default styles;
