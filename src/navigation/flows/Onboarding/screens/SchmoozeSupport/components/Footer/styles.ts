import { colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrap: { width: '100%' },
  extraInfo: {
    flexDirection: 'row',
    gap: dimensions[1],
    paddingHorizontal: dimensions[5],
  },
  footer: {
    backgroundColor: colors.background.white,
    elevation: 10,
    paddingBottom: dimensions[5],
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[3],
    shadowColor: colors.common.black,
    shadowOffset: {
      height: -4,
      width: -4,
    },
    shadowOpacity: 0.1,
  },
  wrap: {
    bottom: 0,
    gap: dimensions[3],
    position: 'absolute',
    width: '100%',
  },
});

export default styles;
