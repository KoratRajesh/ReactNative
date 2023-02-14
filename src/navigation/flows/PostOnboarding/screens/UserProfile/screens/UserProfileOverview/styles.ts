import { StyleSheet } from 'react-native';
import { dimensions } from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  headerWrapper: {
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 1,
  },
  listWrapper: { paddingTop: dimensions[68] },
  wrapper: {
    flex: 1,
    position: 'relative',
  },
});

export default styles;
