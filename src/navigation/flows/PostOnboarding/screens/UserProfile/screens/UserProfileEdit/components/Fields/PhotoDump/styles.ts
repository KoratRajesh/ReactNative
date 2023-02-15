import { StyleSheet } from 'react-native';
import { dimensions } from '@schmoozedating/oasis/foundation';

const styles = StyleSheet.create({
  contentWrapper: { gap: dimensions[2] },
  tile: {
    flex: 1,
    paddingTop: dimensions[2],
  },
  wrapper: { gap: dimensions[7] },
});

export default styles;
