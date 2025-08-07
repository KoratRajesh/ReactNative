import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    justifyContent: 'space-between',
    marginBottom: dimensions[2],
    paddingHorizontal: dimensions[5],
    width: '100%',
  },

  headingWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
});

export default styles;
