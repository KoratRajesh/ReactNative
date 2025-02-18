import { StyleSheet } from 'react-native';

import {
  dimensions,
  gridSystem,
  colors,
  borderRadii,
  borderWidths,
  stroke,
} from '@foundation';

const styles = StyleSheet.create({
  divider: {
    backgroundColor: colors.divider.dividerBlueDiv,
    height: stroke['md'],
    width: '100%',
  },
  headerRow: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[5],
    justifyContent: 'space-between',
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    position: 'relative',
  },
  image: {
    height: dimensions[4],
    transform: [{ rotate: '180deg' }],
    width: dimensions[4],
  },
  list: {
    gap: dimensions[10],
    paddingBottom: dimensions[8],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  preferenceButtonText: {
    color: colors.primary.yaleBlue,
  },
  preferenceButtonWrap: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii['lg'],
    borderWidth: borderWidths['thick'],
    flexDirection: 'row',
    gap: dimensions[2],
    height: dimensions[9],
    paddingHorizontal: dimensions[5],
  },
  scrollWrapper: { gap: dimensions[6] },
  title: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  wrapper: {
    flex: 1,
    gap: dimensions[4],
  },
});

export default styles;
