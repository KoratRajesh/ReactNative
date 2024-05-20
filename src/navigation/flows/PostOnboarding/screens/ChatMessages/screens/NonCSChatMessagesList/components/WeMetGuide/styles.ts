import { colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  headerWrapper: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    width: '100%',
  },
  tooltipImage: {
    aspectRatio: 335 / 90,
    top: 20,
    width: '100%',
  },
  topHeader: {
    alignContent: 'center',
    alignItems: 'center',
    backgroundColor: colors._newColors.background.arcticBlue,
    borderRadius: 26,
    height: 52,
    justifyContent: 'center',
    width: 52,
  },
  wrapper: {
    backgroundColor: colors._newColors.common.black + convertBase100ToHex(40),
    bottom: 0,
    flex: 1,
    left: 0,
    position: 'absolute',
    right: 0,
    top: 0,
  },
});

export default styles;
