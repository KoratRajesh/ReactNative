import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  contentContainerStyle: { gap: dimensions[6], paddingBottom: 30 },
  footerWrapper: {},
  scroll: { position: 'absolute', right: 20, top: 100, zIndex: 5 },
  tagsWrapper: {
    gap: dimensions[6],
  },
  wrapper: {
    flex: 1,
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
