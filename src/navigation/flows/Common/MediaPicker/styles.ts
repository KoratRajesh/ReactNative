import { borderRadii, borderWidths, colors, dimensions } from '@foundation';
import { Platform, StyleSheet } from 'react-native';

const styles = StyleSheet.create({
  captionBar: {
    alignItems: 'center',
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.full,
    flex: 1,
    flexDirection: 'row',
    gap: dimensions[2],
    height: 48,
    paddingHorizontal: dimensions[3],
  },
  captionText: {
    color: colors.typography.tDisabled,
    flex: 1,
  },
  closeButton: {
    backgroundColor: colors.common.black,
    borderColor: colors.primary.yaleBlue,
    borderRadius: borderRadii.full,
    borderWidth: borderWidths.normal,
    padding: dimensions[1.5],
    transform: [{ scaleX: -1 }],
  },
  footer: {
    alignItems: 'center',
    backgroundColor: colors.common.black,
    flexDirection: 'row',
    gap: dimensions[3],
    paddingBottom: Platform.OS === 'ios' ? 34 : 24,
    paddingHorizontal: dimensions[2],
    paddingTop: dimensions[2],
  },
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[4],
    marginBottom: dimensions[3],
    paddingHorizontal: dimensions[4],
  },
  permissionInfo: {
    alignItems: 'center',
    flex: 1,
    gap: dimensions[3],
    height: '100%',
    justifyContent: 'center',
    padding: 20,
  },
  saveButton: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[1],
    position: 'absolute',
    right: 20,
  },
  sendButton: {
    alignItems: 'center',
    backgroundColor: colors.primary.yaleBlue,
    borderRadius: 24,
    height: 48,
    justifyContent: 'center',
    width: 48,
  },
  sendIcon: { height: 24, width: 24 },
  wrapper: {
    backgroundColor: colors.common.black,
    flex: 1,
  },
  zoomInstructionText: {
    color: colors.typography.tDisabled,
    height: 42,
    paddingTop: 12,
    textAlign: 'center',
  },
});

export default styles;
