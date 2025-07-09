import React from 'react';
import { BottomSheetModal, BottomSheetBackdrop } from '@gorhom/bottom-sheet';
import { TouchableOpacity, View, Image } from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';
import { ArrowIcon, StyledText } from '@components';

type Props = {
  onGalleryPress: () => void;
  onAiPhotoPress: () => void;
  ref: React.RefObject<BottomSheetModal>;
};
const OptionsModal = ({ onGalleryPress, onAiPhotoPress, ref }: Props) => {
  const snapPoints = ['30%'];

  const renderBackdrop = (
    props: React.ComponentProps<typeof BottomSheetBackdrop>
  ) => (
    <BottomSheetBackdrop
      {...props}
      appearsOnIndex={0}
      disappearsOnIndex={-1}
      opacity={0.6}
    />
  );

  return (
    <BottomSheetModal
      ref={ref}
      enablePanDownToClose
      backdropComponent={renderBackdrop}
      snapPoints={snapPoints}
    >
      <TouchableOpacity
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: colors.monoVariants.chillGrey_1,
          padding: dimensions[4],
          margin: dimensions[4],
          borderWidth: 1,
          borderColor: colors.monoVariants.chillGrey_2,
          borderRadius: borderRadii.md,
        }}
        onPress={onAiPhotoPress}
      >
        <View
          style={{
            width: dimensions[8],
            height: dimensions[8],
            borderRadius: borderRadii.md,
            backgroundColor: colors.background.white,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Image
            resizeMode="contain"
            source={require('@images/aiphotopicker/aiphotoicon.png')}
            style={{ width: dimensions[5], height: dimensions[5] }}
          />
        </View>
        <View style={{ flex: 1, marginLeft: dimensions[3] }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <StyledText variant="h4">AI Photo selector</StyledText>
            <View
              style={{
                borderRadius: borderRadii.sm,
                backgroundColor: colors.primary.yaleBlue,
                width: 33,
                height: 16,
                justifyContent: 'center',
                alignItems: 'center',
                marginLeft: dimensions[2],
              }}
            >
              <StyledText
                style={{ color: colors.background.tidalGreen }}
                variant="c1-m"
              >
                New
              </StyledText>
            </View>
          </View>
          <StyledText style={{ color: colors.typography.onyx }} variant="b2-m">
            Use AI to pick your best photos
          </StyledText>
        </View>
        <ArrowIcon color={colors.primary.yaleBlue} size={dimensions[4]} />
      </TouchableOpacity>
      <TouchableOpacity
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: colors.monoVariants.chillGrey_1,
          padding: dimensions[4],
          margin: dimensions[4],
          borderWidth: 1,
          borderColor: colors.monoVariants.chillGrey_2,
          borderRadius: borderRadii.md,
        }}
        onPress={onGalleryPress}
      >
        <View
          style={{
            width: dimensions[8],
            height: dimensions[8],
            borderRadius: borderRadii.md,
            backgroundColor: colors.background.white,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Image
            resizeMode="contain"
            source={require('@images/common/gallery.webp')}
            style={{ width: dimensions[5], height: dimensions[5] }}
          />
        </View>
        <View style={{ flex: 1, marginLeft: dimensions[3] }}>
          <View style={{ flexDirection: 'row', alignItems: 'center' }}>
            <StyledText variant="h4">Upload from Gallery</StyledText>
          </View>
          <StyledText style={{ color: colors.typography.onyx }} variant="b2-m">
            Choose photos manually
          </StyledText>
        </View>
        <ArrowIcon color={colors.primary.yaleBlue} size={dimensions[4]} />
      </TouchableOpacity>
    </BottomSheetModal>
  );
};

export default React.memo(OptionsModal);
