import { colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bottomSheetContent: {
    alignItems: 'center',
    gap: dimensions[6],
    marginHorizontal: dimensions[5],
  },
  divider: {
    alignSelf: 'stretch',
    backgroundColor: colors.common.black,
  },
  fieldIcon: {
    aspectRatio: 1 / 1,
    height: dimensions[5],
  },
  hometownWrap: {
    flexDirection: 'row',
    gap: dimensions[2],
  },
  profession: {
    flex: 1,
    flexDirection: 'row',
    gap: dimensions[2],
  },
  professionText: {
    color: colors.typography.vampireBlack,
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
  travelPass: {
    alignItems: 'center',
    borderRadius: dimensions[3],
    flexDirection: 'row',
    gap: dimensions[3],
    marginBottom: dimensions[2],
    padding: dimensions[2],
  },
  travelPassWrap: {
    height: 58,
    width: 86,
  },
  tryTravelPass: {
    color: colors.primary.yaleBlue,
    textAlign: 'center',
  },
  wrapper: {
    borderRadius: dimensions[4],
    gap: dimensions[4],
    padding: dimensions[4],
    width: '100%',
  },
});

export { styles };
