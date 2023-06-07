import { StyleSheet } from 'react-native';
import { dimensions, stroke } from '@foundation';

const DIVIDER_COLOR = '#A7CFEB';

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
  divider: {
    backgroundColor: DIVIDER_COLOR,
    height: stroke['md'],
    width: '100%',
  },
  wrapper: {
    gap: dimensions[5],
  },
});

export { styles };
