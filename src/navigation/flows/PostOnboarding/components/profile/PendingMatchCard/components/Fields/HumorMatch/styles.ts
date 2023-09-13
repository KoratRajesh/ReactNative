import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  background: { ...StyleSheet.absoluteFillObject },
  backgroundContainer: {
    borderRadius: dimensions[3],
    flex: 1,
  },
  backgroundImageContainer: { borderRadius: dimensions[3] },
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
  coverImage: { ...StyleSheet.absoluteFillObject },
  dodgeImage: { aspectRatio: 1 / 1, height: 36 },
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
  imageContainer: {
    alignItems: 'center',
    alignSelf: 'center',
    justifyContent: 'center',
    marginLeft: 20,
    marginTop: dimensions[24],
  },
  lowerDodgeContainer: {
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    flexDirection: 'row',
    gap: 8,
    height: 69,
    paddingHorizontal: dimensions[5],
    paddingVertical: 12,
  },
  nextButton: {
    aspectRatio: 1 / 5,
    height: '100%',
    position: 'absolute',
    right: 0,
    zIndex: 2,
  },
  paginationContainer: {
    alignSelf: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
    position: 'absolute',
    top: dimensions[3],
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
  previousButton: {
    aspectRatio: 1 / 5,
    height: '100%',
    left: 0,
    position: 'absolute',
    top: 0,
    zIndex: 2,
  },

  renderItemContainer: {
    flex: 1,
  },

  upperDodgeContainer: {
    alignItems: 'center',
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    flexDirection: 'row',
    fontSize: 16,
    gap: dimensions[2],
    height: 69,
    padding: 16,
  },

  vectorContainer: {
    alignSelf: 'center',
    borderRadius: dimensions[3],
    height: dimensions[25],
    justifyContent: 'center',
    width: '100%',
  },
  vectorImageContainer: {
    borderRadius: dimensions[3],
    height: 69,
  },
});

export { styles };
