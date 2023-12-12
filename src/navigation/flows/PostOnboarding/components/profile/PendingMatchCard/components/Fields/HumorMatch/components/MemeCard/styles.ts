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
  dodgeText: {
    alignSelf: 'center',
    color: colors.white,
    flexWrap: 'wrap',
    flex: 1,
  },
  footer: {
    alignItems: 'center',
    backgroundColor: colors.darkGreen,
    flexDirection: 'row',
    gap: dimensions[2],
    height: 69,
    padding: 16,
  },
  footerText: {
    alignSelf: 'center',
    color: colors.white,
    flex: 1,
    textAlign: 'center',
  },
  fullScreenIcon: {
    bottom: dimensions[2.5],
    opacity: 0.52,
    position: 'absolute',
    right: dimensions[2.5],
    zIndex: 3,
  },
  gradient: {
    ...StyleSheet.absoluteFillObject,
    borderTopLeftRadius: dimensions[3],
    borderTopRightRadius: dimensions[3],
  },
  insights: {
    borderRadius: 12,
    flex: 1,
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
    padding: 12,
  },
  nextButton: {
    right: 0,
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
    bottom: 55,
    left: 16,
    position: 'absolute',
  },

  previousButton: {
    left: 0,
  },
  profilePicture: { borderRadius: 8, height: 32, width: 32 },
  upperDodgeContainer: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    height: 69,
    padding: 16,
  },
});

export default styles;
