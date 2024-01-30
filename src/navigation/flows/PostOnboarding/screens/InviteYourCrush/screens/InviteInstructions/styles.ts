import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    paddingHorizontal: 20,
    width: '100%',
  },
  wrapper: {
    flex: 1,
  },
});

export default styles;
