import { View, StyleSheet, Pressable, Modal } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';
import { StyledText, CrossIcon, ViewOnceIcon } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { memo } from 'react';

const ViewOnceNudge = ({
  isVisible,
  onClose,
  isForInfo = false,
  footerComponent,
}: {
  isVisible: boolean;
  onClose: () => void;
  isForInfo?: boolean;
  footerComponent: React.ReactNode;
}) => {
  return (
    <Modal
      statusBarTranslucent
      transparent
      animationType="fade"
      visible={isVisible}
    >
      {isForInfo ? (
        <View style={styles.wrapper1}>
          <Pressable style={styles.bgWrapper} onPress={onClose} />
          <View style={styles.container}>
            <Pressable style={styles.closeButton} onPress={onClose}>
              <CrossIcon color={colors.primary.yaleBlue} size={20} />
            </Pressable>
            <View style={styles.iconContainer}>
              <ViewOnceIcon size={48} />
            </View>
            <StyledText style={styles.title} variant="h2">
              {`This is a “View once” photo`}
            </StyledText>
            <View style={styles.bulletContainer}>
              <View style={styles.bulletRow}>
                <View style={styles.bullet} />
                <StyledText style={styles.bulletText}>
                  {`The photo disappears after it’s opened`}
                </StyledText>
              </View>
              <View style={styles.bulletRow}>
                <View style={styles.bullet} />
                <StyledText style={styles.bulletText}>
                  {`Others can’t save, share, copy, or screenshot it`}
                </StyledText>
              </View>
            </View>
          </View>
        </View>
      ) : (
        <View style={styles.wrapper2}>
          <Pressable style={styles.bgWrapper} onPress={onClose} />
          <View style={styles.container}>
            <Pressable style={styles.closeButton} onPress={onClose}>
              <CrossIcon color={colors.primary.yaleBlue} size={20} />
            </Pressable>
            <View style={styles.iconContainer}>
              <ViewOnceIcon size={48} />
            </View>
            <StyledText style={styles.title} variant="h2">
              {`Send photos as “View once”`}
            </StyledText>
            <View style={styles.bulletContainer}>
              <View style={styles.bulletRow}>
                <View style={styles.bullet} />
                <StyledText style={styles.bulletText}>
                  {`The photo disappears after it’s opened`}
                </StyledText>
              </View>
              <View style={styles.bulletRow}>
                <View style={styles.bullet} />
                <StyledText style={styles.bulletText}>
                  {`Others can’t save, share, copy, or screenshot it`}
                </StyledText>
              </View>
            </View>
          </View>
          <FastImage
            source={require('@images/interventions/tooltip.webp')}
            style={styles.tooltip}
          />
          {footerComponent}
        </View>
      )}
    </Modal>
  );
};

const styles = StyleSheet.create({
  bgWrapper: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.common.black,
    opacity: 0.75,
  },
  bullet: {
    backgroundColor: colors.typography.onyx,
    borderRadius: 3,
    height: 6,
    marginTop: 8,
    width: 6,
  },
  bulletContainer: {
    gap: 4,
    width: '100%',
  },
  bulletRow: {
    alignItems: 'flex-start',
    flexDirection: 'row',
    gap: dimensions[3],
  },
  bulletText: {
    color: colors.typography.onyx,
    flex: 1,
  },
  closeButton: {
    padding: 4,
    position: 'absolute',
    right: 16,
    top: 16,
  },
  container: {
    backgroundColor: colors.common.white,
    borderRadius: borderRadii.lg,
    gap: dimensions[4],
    marginHorizontal: dimensions[5],
    overflow: 'hidden',
    padding: dimensions[4],
    paddingBottom: dimensions[6],
  },
  iconContainer: {
    alignItems: 'center',
    alignSelf: 'center',
    aspectRatio: 1,
    backgroundColor: colors.primary.blueShadesBlue_10,
    borderRadius: 36,
    height: 72,
    justifyContent: 'center',
  },
  title: {
    textAlign: 'center',
  },
  tooltip: {
    alignSelf: 'flex-end',
    aspectRatio: 1,
    height: 20,
    marginBottom: 4,
    marginRight: 84,
    marginTop: -4,
  },
  wrapper1: {
    flex: 1,
    justifyContent: 'flex-end',
    paddingBottom: dimensions[10],
  },
  wrapper2: {
    flex: 1,
    justifyContent: 'flex-end',
  },
});

export default memo(ViewOnceNudge);
