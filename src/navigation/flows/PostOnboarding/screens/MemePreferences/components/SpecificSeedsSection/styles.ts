import { StyleSheet } from 'react-native';
import { dimensions } from '@foundation';

const styles = StyleSheet.create({
  cardWrapper: {
    flexDirection: 'row',
    marginBottom: dimensions[3],
    width: '50%',
  },
  cards: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  wrapper: {
    gap: dimensions[5],
  },
});

export { styles };
