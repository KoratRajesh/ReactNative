import { Keyboard, Pressable, View, ViewStyle } from 'react-native';
import {
  ArrowIcon,
  BackWithShaftIcon,
  BottomSheet,
  BottomSheetRef,
  OutlinedText,
  TipsIcon,
  TopNavIconButton,
} from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import { Props } from './types';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useCallback, useRef } from 'react';
import { AnalyticsManager, EventEnum } from '@managers';
import { WritingBioTipsSheet } from '..';

const AddPromptsHeader = ({
  onPressBack,
  onPressHeader,
  bioOnly = false,
  onTipsIconLayout,
}: Props) => {
  const bioTipsSheetRef = useRef<BottomSheetRef>(null);
  const tipsIconRef = useRef<View>(null);
  const { top } = useSafeAreaInsets();
  const wrapperStyle: ViewStyle = { paddingTop: Math.max(top, dimensions[12]) };

  const onPressTips = useCallback(() => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.EditProfilePrompt,
      eventName: 'Bio Hint Clicked',
    });
    Keyboard.dismiss();
    setTimeout(() => {
      bioTipsSheetRef.current?.present();
    }, 100);
  }, []);

  const handleTipsIconLayout = useCallback(() => {
    tipsIconRef.current?.measure((x, y, width, height, pageX, pageY) => {
      if (onTipsIconLayout) {
        onTipsIconLayout({ x: pageX, y: pageY, width, height });
      }
    });
  }, [onTipsIconLayout]);

  return (
    <View style={styles.headerWrap}>
      {!bioOnly ? (
        <View style={[styles.gradient, wrapperStyle]}>
          <TopNavIconButton
            icon={<BackWithShaftIcon color={colors.primary.yaleBlue} />}
            hitSlop={{
              top: dimensions[2],
              bottom: dimensions[2],
              left: dimensions[2],
              right: dimensions[2],
            }}
            onPress={onPressBack}
          />
          <Pressable style={styles.header} onPress={onPressHeader}>
            <OutlinedText>Add prompts</OutlinedText>
            <View style={styles.arrow}>
              <ArrowIcon color={colors.primary.yaleBlue} strokeWidth={3} />
            </View>
          </Pressable>
        </View>
      ) : (
        <View style={[styles.gradient, wrapperStyle]}>
          <TopNavIconButton
            hitSlop={{
              top: dimensions[2],
              bottom: dimensions[2],
              left: dimensions[2],
              right: dimensions[2],
            }}
            icon={
              <View
                style={{
                  borderRadius: borderRadii.full,
                  borderWidth: 1.2,
                  borderColor: colors.typography.blueDisabled,
                  padding: dimensions[1.5],
                  overflow: 'hidden',
                }}
              >
                <View
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    borderRightWidth: 2,
                    borderBottomWidth: 4,
                    borderColor: colors.common.black_12,
                    borderRadius: borderRadii.full,
                  }}
                />
                <BackWithShaftIcon
                  color={colors.primary.yaleBlue}
                  size={dimensions[4]}
                />
              </View>
            }
            onPress={onPressBack}
          />
          <View
            style={{
              flex: 1,
              alignItems: 'center',
              justifyContent: 'space-between',
              flexDirection: 'row',
            }}
          >
            <OutlinedText>Bio</OutlinedText>
            <Pressable
              ref={tipsIconRef}
              hitSlop={dimensions[4]}
              style={{
                paddingHorizontal: 8,
                paddingVertical: 4,
                marginRight: dimensions[2],
              }}
              onLayout={handleTipsIconLayout}
              onPress={onPressTips}
            >
              <TipsIcon />
            </Pressable>
          </View>
        </View>
      )}

      <BottomSheet ref={bioTipsSheetRef}>
        <WritingBioTipsSheet />
      </BottomSheet>
    </View>
  );
};

export default AddPromptsHeader;
