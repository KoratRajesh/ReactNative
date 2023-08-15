import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  backgroundWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.black,
    opacity: 0.6,
  },
  cardFooter: {
    backgroundColor: colors.paleBlue,
    borderRadius: dimensions[1],
    paddingHorizontal: dimensions[2],
    paddingVertical: dimensions[1],
  },
  clock: {
    aspectRatio: 1,
    height: dimensions[4],
  },
  comingSoonCard: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: dimensions[5],
    gap: dimensions[3],
    marginHorizontal: dimensions[5],
    paddingHorizontal: dimensions[4],
    paddingVertical: dimensions[6],
  },
  comingSoonCardHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
  },

  modalWrapper: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
  },
});

export default styles;
