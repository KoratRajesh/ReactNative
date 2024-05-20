import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  divider: {
    alignSelf: 'stretch',
    height: 1.2,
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
    flex: 1,
    flexWrap: 'wrap',
  },
  professionTextWrapper: {
    alignItems: 'flex-start',
    flexDirection: 'column',
    flexWrap: 'wrap',
    flex: 1,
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
