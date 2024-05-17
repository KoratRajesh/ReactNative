import { colors, dimensions, stroke } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  divider: {
    backgroundColor: colors._newColors.divider.dividerBlueDiv,
    flex: 1,
    height: stroke['md'],
  },
  dividerText: {
    color: colors._newColors.typography.onyx,
    height: 21,
    marginTop: 3,
  },
  dividerWrapper: {
    alignItems: 'center',
    flex: 1,
    flexDirection: 'row',
    gap: dimensions[3],
    zIndex: -1,
  },
  extraMetaText: {
    color: colors._newColors.typography.onyx,
  },
  headerText: {
    flexDirection: 'column',
    gap: dimensions[2],
  },
});

export default styles;
