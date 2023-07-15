import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  wrapper: {
    alignItems: 'center',
    flex: 1,
    gap: 20,
    paddingBottom: dimensions[10],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[6],
  },
});

export { styles };
