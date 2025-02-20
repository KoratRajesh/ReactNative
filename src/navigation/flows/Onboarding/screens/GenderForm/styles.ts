import { colors, dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  buttonWrapper: {
    backgroundColor: colors.common.white,
    bottom: 0,
    gap: dimensions[5],
    left: 0,
    minHeight: dimensions[13],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: 12,
    position: 'absolute',
    right: 0,
  },
  contentWrapper: {
    flex: 1,
    flexDirection: 'column',
    gap: dimensions[5],
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
  },
  form: {
    alignItems: 'flex-start',
    flexDirection: 'column',
    gap: dimensions[8],
  },
  gender: {
    width: '100%',
  },
  genderGuidelines: {
    alignItems: 'center',
    alignSelf: 'center',
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: 12,
    bottom: 120,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    padding: 12,
    position: 'absolute',
  },
  metaText: {
    gap: dimensions[2],
    marginTop: dimensions[3],
  },
  modalIconWrap: {
    height: dimensions[8],
    width: dimensions[8],
  },
  name: {
    width: '100%',
  },
});

export { styles };
