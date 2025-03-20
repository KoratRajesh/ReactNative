import { colors, dimensions } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrap: { width: '100%' },
  footer: {
    alignItems: 'center',
    backgroundColor: colors.background.white,
    bottom: 0,
    elevation: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[5],
    paddingVertical: dimensions[3],
    position: 'absolute',
    shadowColor: colors.common.black,
    shadowOffset: {
      height: -4,
      width: -4,
    },
    shadowOpacity: 0.1,
    width: '100%',
  },
});

export default styles;
