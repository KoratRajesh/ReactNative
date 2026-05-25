import { borderRadii, colors, dimensions } from '@foundation';
import { Platform, Pressable, StyleSheet, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { TopNavIconButton } from '../Button';
import { ViewOnceIcon } from '../Icon';
import StyledText from '../StyledText';
import { memo } from 'react';

const CaptionFooterView = ({
  totalItems = 0,
  isViewOnce = false,
  handleSavePress,
  setIsViewOnce,
  isViewOnceEnabled = true,
}: {
  totalItems?: number;
  isViewOnce?: boolean;
  handleSavePress: () => void;
  setIsViewOnce?: (value: boolean) => void;
  isViewOnceEnabled?: boolean;
}) => {
  const onPress = () => {
    if (totalItems > 1) {
      return;
    }
    setIsViewOnce?.(!isViewOnce);
  };

  return (
    <View style={styles.footer}>
      <Pressable style={styles.captionBar} onPress={handleSavePress}>
        <StyledText style={styles.captionText}>Add a caption...</StyledText>
        {isViewOnceEnabled ? (
          <Pressable onPress={onPress}>
            <ViewOnceIcon
              isActive={isViewOnce}
              isDisabled={totalItems > 1}
              size={24}
            />
          </Pressable>
        ) : null}
      </Pressable>
      <TopNavIconButton
        showShadow
        withBackground
        colorScheme="blue"
        size="xl"
        icon={
          <FastImage
            resizeMode="contain"
            source={require('@images/chat-screen/send-white.webp')}
            style={styles.sendIcon}
          />
        }
        onPress={handleSavePress}
      />
    </View>
  );
};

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
  footer: {
    alignItems: 'center',
    backgroundColor: colors.common.black,
    flexDirection: 'row',
    gap: dimensions[3],
    paddingBottom: Platform.OS === 'ios' ? 34 : 24,
    paddingHorizontal: dimensions[2],
    paddingTop: dimensions[2],
  },
  sendIcon: { height: 24, width: 24 },
});

export default memo(CaptionFooterView);
