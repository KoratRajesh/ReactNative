import { colors } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  arrow: {
    transform: [{ rotate: '90deg' }],
  },
  gradient: {
    backgroundColor: colors.background.white,
    elevation: 4,
    flexDirection: 'row',
    gap: 12,
    paddingBottom: 16,
    paddingLeft: 20,
    shadowColor: colors.common.black,
    shadowOffset: {
      height: 4,
      width: 4,
    },
    shadowOpacity: 0.1,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: 12,
  },
  headerWrap: {
    left: 0,
    position: 'absolute',
    right: 0,
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
