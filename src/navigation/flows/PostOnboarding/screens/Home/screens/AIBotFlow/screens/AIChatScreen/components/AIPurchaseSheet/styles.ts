import { dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  giftIcon: {
    aspectRatio: 1,
    width: dimensions[20],
  },
  text: { flex: 1, textAlign: 'center' },
  textWrapper: {
    alignItems: 'center',
    gap: dimensions[2],
  },
  wrapper: {
    gap: dimensions[8],
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[2],
  },
});

export default styles;
