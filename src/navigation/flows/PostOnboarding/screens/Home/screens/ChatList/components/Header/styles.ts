import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[3],
    justifyContent: 'space-between',
    paddingHorizontal: dimensions[5],
  },
  headingWrapper: {
    flex: 1,
    justifyContent: 'center',
  },
  tabSwitcherWrapper: {
    borderBottomColor: colors._newColors.divider.dividerBlueDiv,
    borderBottomWidth: 1.2,
    paddingHorizontal: dimensions[2],
  },
  unreadSign: {
    backgroundColor: colors._newColors.semantics.cinnamonRed,
    borderColor: colors._newColors.common.white,
    borderRadius: borderRadii['full'],
    height: dimensions[2],
    position: 'absolute',
    right: -dimensions[0.5],
    top: -dimensions[0],
    width: dimensions[2],
  },
});

export default styles;
