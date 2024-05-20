import { colors } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const { height, width } = Dimensions.get('screen');

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors._newColors.background.arcticBlue,
    height,
    marginTop: 150,
    opacity: 0.7,
    position: 'absolute',
    width,
  },
  gradientWrapper: {
    alignContent: 'center',
    alignItems: 'center',
    height: height - 200,
    justifyContent: 'center',
    paddingHorizontal: 20,
    width: width,
  },
  iconWrapper: {
    alignSelf: 'center',
    backgroundColor: colors._newColors.semantics.cosmicYellowCosmicYellow,
    borderRadius: 22,
    height: 44,
    padding: 12,
    width: 44,
  },
  wrapper: {
    alignContent: 'center',
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    position: 'absolute',
    top: 100,
  },
});

export default styles;
