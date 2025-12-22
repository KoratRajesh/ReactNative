import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.6,
  },
  modalWrapper: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: 20,
    gap: 24,
    paddingHorizontal: 16,
    paddingVertical: 24,
  },
  progressBarWrapper: {
    alignItems: 'center',
    backgroundColor: colors.monoVariants.chillGrey_2,
    borderRadius: dimensions[2],
    flex: 1,
    flexDirection: 'row',
    gap: dimensions[3],
    padding: dimensions[3],
  },
  wrapper: {
    flex: 1,
    gap: dimensions[7],
    justifyContent: 'flex-end',
    paddingBottom: dimensions[5],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
