import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  cardsWrap: {
    gap: dimensions[6],
    justifyContent: 'center',
    paddingTop: dimensions[5],
    zIndex: 1,
  },
  shareButton: {
    alignSelf: 'center',
    position: 'absolute',
  },
  wrapper: {
    flex: 1,
    padding: dimensions[5],
  },
});

export default styles;
