import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    marginBottom: dimensions[3],
    paddingHorizontal: 20,
  },
  imageWrapper: {
    height: dimensions[20],
    width: dimensions[23],
  },
  itemWrapper: {
    alignContent: 'center',
    height: dimensions[20],
    paddingRight: dimensions[3],
  },
});

export default styles;
