import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.6,
  },
  image: {
    alignSelf: 'center',
    height: 60,
    width: 55,
  },
  modalWrapper: {
    backgroundColor: colors.common.white,
    borderRadius: 20,
    gap: dimensions[6],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[5],
  },
  progressBar: {
    flex: 1,
  },
  progressBarWrapper: {
    alignItems: 'center',
    backgroundColor: colors.monoVariants.chillGrey_2,
    borderRadius: dimensions[2],
    flexDirection: 'row',
    gap: dimensions[3],
    height: 30,
    padding: dimensions[3],
  },
  progressCount: {
    height: 15,
  },
  subtitle: {
    color: colors.typography.onyx,
    textAlign: 'center',
  },
  textWrapper: {
    alignItems: 'center',
    flexDirection: 'column',
    gap: 8,
  },
  wrapper: {
    flex: 1,
    gap: dimensions[7],
    justifyContent: 'flex-end',
    paddingBottom: dimensions[8],
    paddingHorizontal: dimensions[5],
  },
});

export default styles;
