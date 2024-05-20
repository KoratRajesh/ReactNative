import { colors, dimensions } from '@foundation';
import { Dimensions, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrapper: {
    backgroundColor: colors._newColors.common.white,
    minHeight: dimensions[13],
    paddingBottom: 32,
    paddingHorizontal: dimensions[5],
    paddingTop: 16,
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    marginBottom: dimensions[3],
  },
  infoWrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.greenShades.matchRecCard,
    borderColor: colors._newColors.greenShades.matchRecCard,
    borderRadius: 12,
    borderWidth: 1.2,
    flexDirection: 'row',
    gap: dimensions[2],
    padding: 12,
  },
  innerWrapper: {
    alignItems: 'center',
    backgroundColor: colors._newColors.primary.blueShadesBlue_10,
    borderRadius: 12,
    gap: dimensions[4],

    paddingHorizontal: 20,
    paddingVertical: 16,
  },
  listText: {
    color: colors._newColors.typography.onyx,
  },
  outerWrapper: {
    backgroundColor: colors._newColors.common.white,
    borderRadius: 20,
    gap: dimensions[6],

    padding: 20,
  },
  shadowWrapper: {
    backgroundColor: colors._newColors.common.white,
    elevation: 25,
    shadowColor: colors._newColors.common.black,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.16,
    shadowRadius: 4,
    width: Dimensions.get('screen').width,
  },
});

export default styles;
