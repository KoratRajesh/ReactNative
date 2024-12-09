import { colors } from '@foundation';

import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  arrow: {
    transform: [{ rotate: '90deg' }],
  },
  gradient: {
    backgroundColor: colors.background.white,
    elevation: 10,
    flexDirection: 'row',
    gap: 12,
    paddingBottom: 16,
    paddingLeft: 20,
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
