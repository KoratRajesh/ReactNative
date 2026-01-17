import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.6,
  },
  modalView: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    gap: dimensions[5],
    paddingBottom: dimensions[4],
    paddingHorizontal: dimensions[4],
    paddingTop: dimensions[6],
  },
  subtitle: { color: colors.typography.onyx, textAlign: 'center' },
  textView: {
    gap: dimensions[3],
  },
  title: { color: colors.typography.vampireBlack, textAlign: 'center' },
  wrapper: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
