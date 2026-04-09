import { MARGIN } from '@components/shared/SortableList/config';
import { borderRadii, colors, dimensions } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  card: {
    aspectRatio: 1,
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.md,
    borderStyle: 'solid',
    flex: 1,
    justifyContent: 'center',
    margin: MARGIN,
    minWidth: '33%',
  },
  crossButton: {
    borderColor: colors.background.arcticBlue,
    borderRadius: borderRadii.full,
    borderWidth: 1.6,
    position: 'absolute',
    right: -6,
    top: -6,
  },
  image: {
    borderColor: colors.divider.dividerBlueDiv,
    borderRadius: borderRadii.md,
    flex: 1,
  },
  incognitoTitle: { height: 32, width: 28 },
  incognitoView: {
    alignItems: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: borderRadii.md,
    flexDirection: 'row',
    gap: 12,
    marginHorizontal: dimensions[3],
    padding: 12,
  },
  loader: { aspectRatio: 1, height: dimensions[10] },
  mainTag: { bottom: 8, left: 8, position: 'absolute' },
  nonEmptyCard: {
    backgroundColor: colors.common.white,
    borderWidth: 1.2,
  },
  plusButton: {
    alignSelf: 'center',
    position: 'absolute',
    // top: '40%',
  },
  scrim: {
    backgroundColor: colors.common.black,
    height: '100%',
    opacity: 0.6,
    position: 'absolute',
    width: '100%',
  },
});

export { styles };
