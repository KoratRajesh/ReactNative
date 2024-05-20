import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors._newColors.common.black,
    opacity: 0.75,
  },
  image: {
    alignSelf: 'center',
    aspectRatio: 1,
    borderRadius: borderRadii.full,
    height: 120,
  },
  infoWrapper: {
    backgroundColor: colors._newColors.greenShades.matchRecCard,
    borderColor: colors._newColors.greenShades.matchRecCard,
    borderRadius: 8,
    borderWidth: 1.2,
    padding: 12,
  },
  innerWrapper: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: 20,
    gap: 24,
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  text: { textAlign: 'center' },
  wrapper: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
