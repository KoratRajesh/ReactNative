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
    flex: 1,
    flexDirection: 'row',
    gap: dimensions[2],
  },
  professionText: {
    color: colors.typography.vampireBlack,
    flex: 1,
    flexWrap: 'wrap',
  },
  professionTextWrapper: {
    alignItems: 'flex-start',
    flexDirection: 'column',
    flex: 1,
    gap: dimensions[1],
    justifyContent: 'center',
  },
  professionTitle: {
    color: colors.typography.onyx,
  },
  topWrapper: {
    flexDirection: 'row',
    gap: dimensions[3],
  },
  wrapper: {
    borderRadius: dimensions[3],
    gap: dimensions[4],
    padding: dimensions[4],
    width: '100%',
  },
});

export { styles };
