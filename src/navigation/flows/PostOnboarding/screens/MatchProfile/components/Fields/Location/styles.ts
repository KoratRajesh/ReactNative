import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  divider: {
    alignSelf: 'stretch',
    backgroundColor: colors._newColors.common.black,
  },
  fieldIcon: {
    aspectRatio: 1 / 1,
    height: dimensions[5],
  },
  profession: {
    flexDirection: 'row',
    gap: dimensions[2],
  },
  professionText: {
    color: colors._newColors.typography.vampireBlack,
  },
  professionTextWrapper: {
    alignItems: 'flex-start',
    flexDirection: 'column',
    gap: dimensions[1],
    justifyContent: 'center',
  },
  professionTitle: {
    color: colors._newColors.typography.onyx,
  },
  wrapper: {
    borderRadius: dimensions[3],
    gap: dimensions[4],
    padding: dimensions[4],
    width: '100%',
  },
});

export { styles };
