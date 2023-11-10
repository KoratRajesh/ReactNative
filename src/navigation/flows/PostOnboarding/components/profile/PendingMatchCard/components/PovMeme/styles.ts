import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  dodgeText: {
    alignSelf: 'center',
    color: colors.white,
    flexWrap: 'wrap',
    flex: 1,
  },
  fullScreenIcon: {
    bottom: dimensions[2.5],
    opacity: 0.52,
    position: 'absolute',
    right: dimensions[2.5],
    zIndex: 3,
  },
  nextButton: {
    aspectRatio: 1 / 5,
    height: '100%',
    position: 'absolute',
    right: 0,
    zIndex: 2,
  },
  povContainer: {
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    flex: 1,
  },
  povMeme: {
    flex: 1,
    marginBottom: dimensions[6],
    marginHorizontal: 20,
    marginTop: dimensions[6.5],
  },
  predictionTooltip: {
    bottom: 57,
    height: 25,
    left: 16,
    position: 'absolute',
    width: 120,
  },
  previousButton: {
    aspectRatio: 1 / 5,
    height: '100%',
    left: 0,
    position: 'absolute',
    top: 0,
    zIndex: 2,
  },
  upperDodgeContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    fontSize: 16,
    gap: dimensions[2],
    height: 69,
    padding: 16,
  },
});

export default styles;
