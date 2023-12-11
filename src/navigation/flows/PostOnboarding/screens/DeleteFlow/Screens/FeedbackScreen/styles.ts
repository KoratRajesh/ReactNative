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
  wrapper: {
    borderRadius: 20,
    gap: 12,

    width: '100%',
  },
});

export default styles;
