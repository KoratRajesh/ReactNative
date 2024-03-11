import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  footerWrapper: {
    // marginTop: dimensions[1.5],
  },
  scroll: { position: 'absolute', right: 20, top: 100, zIndex: 2 },
  tagsWrapper: {
    gap: dimensions[6],
  },
  wrapper: {
    flex: 1,
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
