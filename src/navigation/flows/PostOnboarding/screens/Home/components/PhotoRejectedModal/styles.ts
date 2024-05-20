import { colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  imageWrapper: {
    alignSelf: 'center',
    borderRadius: dimensions[10],
    height: dimensions[20],
    width: dimensions[20],
  },
  outerWrapper: {
    backgroundColor: colors._newColors.common.black + convertBase100ToHex(80),
    flex: 1,
  },
  wrapper: {
    alignItems: 'flex-start',
    backgroundColor: colors._newColors.common.white,
    bottom: 0,
    gap: dimensions[5],

    paddingHorizontal: dimensions[5],
    paddingVertical: 20,
    position: 'absolute',
    width: '100%',
  },
});

export default styles;
