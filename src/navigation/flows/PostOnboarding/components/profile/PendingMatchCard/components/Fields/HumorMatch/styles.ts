import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  background: { ...StyleSheet.absoluteFillObject },
  backgroundContainer: { aspectRatio: 3 / 4, borderRadius: dimensions[3] },
  backgroundImageContainer: { borderRadius: dimensions[3] },
  compatibilityContainer: {
    alignItems: 'center',
    flexDirection: 'column',
    gap: dimensions[1],
  },
  container: { borderRadius: dimensions[3], flex: 1, gap: dimensions[6] },
  coverImage: { ...StyleSheet.absoluteFillObject },
  dodgeImage: { height: 42, width: 50 },
  dodgeText: {
    alignSelf: 'center',
    color: colors.white,
    flexWrap: 'wrap',
    flex: 1,
  },
  fullScreenIcon: {
    bottom: dimensions[2.5],
    position: 'absolute',
    right: dimensions[2.5],
    zIndex: 3,
  },
  imageContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: dimensions[20],
  },
  lowerDodgeContainer: {
    flexDirection: 'row',
    gap: 8,
    marginHorizontal: dimensions[5],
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
    backgroundColor: colors.black,
    borderRadius: dimensions[3],
    flex: 1,
  },
  povMeme: { borderRadius: dimensions[3], flex: 1 },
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
    flexDirection: 'row',
    gap: dimensions[2],
    paddingBottom: dimensions[3],
    paddingHorizontal: dimensions[5],
    paddingTop: dimensions[10],
  },
  vectorContainer: {
    alignSelf: 'center',
    borderRadius: dimensions[3],
    height: dimensions[25],
    justifyContent: 'center',
    width: '100%',
  },
  vectorImageContainer: { borderRadius: dimensions[3] },
});

export { styles };
