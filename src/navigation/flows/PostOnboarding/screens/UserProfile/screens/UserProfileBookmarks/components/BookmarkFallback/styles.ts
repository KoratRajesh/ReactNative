import { colors, gridSystem } from '@foundation';
import { StyleSheet, Dimensions } from 'react-native';

console.log(Dimensions.get('window').width);
const screenWidth = Dimensions.get('window').width;
const styles = StyleSheet.create({
  button: {
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
  },
  image: { aspectRatio: 0.653, left: -10, top: -45, width: screenWidth * 0.6 },
  lottie: {
    aspectRatio: 1,
    left: '15%',
    position: 'absolute',
    top: '57%',
    width: 200,
  },
  text: {
    paddingHorizontal: 20,
    textAlign: 'center',
  },
  wrapper: {
    backgroundColor: colors._newColors.others.blueL5,
    borderRadius: 20,
    gap: 16,
    marginHorizontal: 20,
    overflow: 'hidden',
    paddingBottom: 20,
  },
});

export { styles };
