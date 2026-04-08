import { colors, dimensions, gridSystem } from '@foundation';
import { StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  bottomWrapper: {
    bottom: 0,
    gap: 18,
    left: 0,
    position: 'absolute',
    right: 0,
  },
  buttonWrapper: {
    backgroundColor: colors.common.white,
    paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
    paddingTop: 12,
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
  genderIcon: {
    height: 16,
    width: 16,
  },
  genderInfo: {
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: 12,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginHorizontal: 20,
    padding: 12,
  },
  genderInfoText: {
    color: colors.typography.onyx,
    flex: 1,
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
