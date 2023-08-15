import { StyleSheet } from 'react-native';

import { colors, dimensions, gridSystem } from '@foundation';

const styles = StyleSheet.create({
  body: {
    alignItems: 'center',
    gap: dimensions[6],
    width: '100%',
  },
  bodyText: {
    color: colors.vampireBlack,
    textAlign: 'center',
    width: gridSystem.nestedGrid.getWidthByColumns(6),
  },
  bodyWrapper: {
    paddingTop: dimensions[11],
    position: 'relative',
    width: '100%',
  },
  bottomSheet: {
    gap: dimensions[7],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: dimensions[2.5],
  },
  bottomSheetBodyWrapper: {
    position: 'relative',
    width: '100%',
  },
  bottomSheetContent: {
    alignItems: 'center',
    gap: dimensions[4],
    width: '100%',
  },
  bottomSheetFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    width: '100%',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: dimensions[11],
    width: '100%',
  },
  header: {
    alignItems: 'center',
    gap: dimensions[5],
    width: '100%',
  },
  image: {
    aspectRatio: 82 / 80,
    height: dimensions[21],
  },
  searchBarWrapper: { width: '100%' },
  successImage: {
    aspectRatio: 72 / 40,
    height: dimensions[10],
  },
  successSchoolMessage: { color: colors.philippineGray },
  successSchoolName: { color: colors.trexPurple },
  successSchoolWrapper: {
    alignItems: 'center',
    gap: dimensions[1],
  },
  wrapper: {
    alignItems: 'center',
    flex: 1,
    height: '100%',
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: dimensions[2.5],
  },
});

export default styles;
