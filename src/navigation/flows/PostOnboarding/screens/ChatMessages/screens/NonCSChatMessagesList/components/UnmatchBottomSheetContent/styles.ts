import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrapper: { height: 40, marginTop: dimensions[4], width: '100%' },
  wrapper: {
    alignItems: 'center',
    gap: dimensions[3],
    justifyContent: 'center',
    padding: 20,
    width: '100%',
  },
});

export default styles;
