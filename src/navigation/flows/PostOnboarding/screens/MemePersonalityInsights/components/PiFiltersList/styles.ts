import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  cardsWrap: {
    gap: dimensions[6],
    justifyContent: 'center',
    paddingTop: dimensions[5],
    zIndex: 1,
  },
  headerContainer: {
    left: 0,
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[6],
    position: 'absolute',
    right: 0,
    top: 0,
    zIndex: 10,
  },
  infoButton: {
    paddingHorizontal: 4,
    paddingVertical: 2,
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
