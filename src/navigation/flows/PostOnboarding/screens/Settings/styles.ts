import { StyleSheet } from 'react-native';

import {
  borderRadii,
  borderWidths,
  colors,
  dimensions,
  gridSystem,
} from '@foundation';

const styles = StyleSheet.create({
  bottomContainer: {
    alignItems: 'center',
    paddingTop: dimensions[8],
  },
  card: {
    backgroundColor: colors.white,
    borderColor: colors.black,
    borderRadius: borderRadii['lg'],
    borderWidth: borderWidths['normal'],
    paddingBottom: dimensions[3],
    paddingHorizontal: gridSystem.nestedGrid.horizontalPadding,
    paddingTop: dimensions[6],
  },
  footer: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: dimensions[4],
  },
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[5],
    justifyContent: 'space-between',
    paddingVertical: dimensions[4],
    position: 'relative',
  },
  logo: {
    alignSelf: 'center',
    aspectRatio: 1 / 1,
    height: dimensions[24],
    position: 'relative',
    width: dimensions[24],
  },
  permissionsCard: { paddingVertical: dimensions[5] },
  scrollWrapper: { gap: dimensions[6] },
  titleAlign: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[5],
  },
  wrapper: {
    flex: 1,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    position: 'relative',
  },
});

export default styles;
