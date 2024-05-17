import { StyleSheet } from 'react-native';

import { colors } from '@foundation';

const styles = StyleSheet.create({
  buttonWrapper: {
    backgroundColor: colors._newColors.common.white,
    bottom: 0,
    paddingBottom: 32,
    paddingHorizontal: 20,
    paddingTop: 12,
    position: 'absolute',
    width: '100%',
  },
  card: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: 20,
    gap: 20,
    paddingHorizontal: 16,
    paddingVertical: 24,
    width: '100%',
  },
  description: {
    color: colors._newColors.typography.onyx,
    textAlign: 'center',
  },
  innerWrapper: {
    alignItems: 'center',
    flex: 1,
    gap: 32,
    justifyContent: 'center',
  },
  title: {
    textAlign: 'center',
  },
  wrapper: { flex: 1, paddingHorizontal: 20 },
});

export default styles;
