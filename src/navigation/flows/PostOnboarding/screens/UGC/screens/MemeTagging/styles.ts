import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  carousel: {
    alignSelf: 'center',
    paddingBottom: 68,
  },
  footerWrapper: {},
  scroll: { position: 'absolute', right: 20, top: 120, zIndex: 2 },
  tagsWrapper: {
    gap: dimensions[6],
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
