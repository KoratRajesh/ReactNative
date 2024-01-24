import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[2],
  },
  loader: {
    alignSelf: 'center',
    height: 80,
    width: 80,
  },
  wrapper: {
    flex: 1,
    gap: dimensions[3],
  },
});

export default styles;
