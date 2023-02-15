import { StyleSheet } from 'react-native';

import { colors, dimensions } from '@foundation';

const styles = StyleSheet.create({
  text: { color: colors.white },
  wrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    width: '100%',
  },
});

export default styles;
