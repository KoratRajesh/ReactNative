import { colors, dimensions } from '@foundation';
import { Platform, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bottomSheet: {
    position: 'absolute',
    width: '100%',
    ...Platform.select({
      android: { elevation: 3 },
      ios: {
        shadowColor: colors.common.black,
        shadowOpacity: 1,
        shadowRadius: 6,
        shadowOffset: {
          width: 2,
          height: 2,
        },
      },
    }),
    backgroundColor: colors.red,
    borderTopLeftRadius: dimensions[8],
    borderTopRightRadius: dimensions[8],
  },
  container: {
    flex: 1,
  },
  dragHandle: {
    backgroundColor: colors.divider.dividerBlueDiv,
    borderRadius: 10,
    height: 6,
    width: 100,
  },
  draggableArea: {
    alignItems: 'center',
    alignSelf: 'center',
    height: 32,
    justifyContent: 'center',
    width: 132,
  },
});
export default styles;
