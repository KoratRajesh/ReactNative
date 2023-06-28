import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  divider: {
    alignSelf: 'stretch',
    backgroundColor: colors.black,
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
    color: colors.vampireBlack,
  },
  professionTextWrapper: {
    alignItems: 'flex-start',
    flexDirection: 'column',
    gap: dimensions[1],
    justifyContent: 'center',
  },
  professionTitle: {
    color: colors.onyxBlue,
  },
  wrapper: {
    backgroundColor: colors.paleBlue,
    borderRadius: dimensions[3],
    gap: dimensions[4],
    padding: dimensions[4],
    width: '100%',
  },
});

export { styles };
