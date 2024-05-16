import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  actionButtons: {
    aspectRatio: 1 / 5,
    height: '100%',
    position: 'absolute',
    top: 0,
    zIndex: 2,
  },
  background: { ...StyleSheet.absoluteFillObject },
  compatibilityContainer: {
    alignItems: 'center',
    flexDirection: 'column',
    gap: dimensions[1],
  },
  container: {
    alignItems: 'center',
    borderRadius: dimensions[3],
    flex: 1,
    gap: dimensions[6],
  },

  dodgeImage: { aspectRatio: 1 / 1, height: 36 },

  dodgeText: {
    alignSelf: 'center',
    color: colors._newColors.common.white,
    flexWrap: 'wrap',
    flex: 1,
  },
  imageContainer: {
    alignItems: 'center',
    alignSelf: 'center',
    justifyContent: 'center',
    marginLeft: 20,
    marginTop: dimensions[24],
  },
  lowerDodgeContainer: {
    flexDirection: 'row',
    gap: 8,
    height: 69,
    paddingHorizontal: dimensions[5],
    paddingVertical: 12,
  },

  nextButton: {
    right: 0,
  },
  previousButton: {
    left: 0,
  },
});

export default styles;
