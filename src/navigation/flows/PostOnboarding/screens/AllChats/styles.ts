import { StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
  textVariants,
} from '@foundation';

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderColor: colors.onyx,
    borderRadius: borderRadii['lg'],
    borderWidth: borderWidths['normal'],
    flex: 1,
    gap: dimensions[4],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingVertical: dimensions[6],
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    justifyContent: 'space-between',
    width: '100%',
  },
  headingWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  searchBar: {
    alignItems: 'center',
    backgroundColor: colors.titanWhite,
    borderRadius: borderRadii['lg'],
    flexDirection: 'row',
    gap: dimensions[2.5],
    padding: dimensions[2],
  },
  searchBarInput: {
    ...textVariants.b2,
    padding: 0,
  },
  wrapper: {
    flex: 1,
    gap: dimensions[4],
    paddingBottom: dimensions[5.5],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
});

export default styles;
