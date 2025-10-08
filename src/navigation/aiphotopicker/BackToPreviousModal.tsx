import {
  Image,
  ImageSourcePropType,
  TouchableOpacity,
  View,
} from 'react-native';
import { borderRadii, colors, dimensions } from '@foundation';

import React from 'react';
import { StyledText } from '@components';
type Props = {
  title?: string;
  subTitle?: string;
  onPrimaryCtaPress: () => void;
  onSecondaryCtaPress: () => void;
  onTertiaryCtaPress: () => void;
  onClose: () => void;
  primaryCtaLabel?: string;
  secondaryCtaLabel?: string;
  tertiaryCtaLabel?: string;
  primaryCtaIcon?: ImageSourcePropType;
  secondaryCtaIcon?: ImageSourcePropType;
  tertiaryCtaIcon?: ImageSourcePropType;
};
const BackToPreviousModal = ({
  title,
  subTitle,
  onPrimaryCtaPress,
  onSecondaryCtaPress,
  onTertiaryCtaPress,
  onClose,
  primaryCtaLabel,
  secondaryCtaLabel,
  tertiaryCtaLabel,
  primaryCtaIcon,
  secondaryCtaIcon,
  tertiaryCtaIcon,
}: Props) => {
  return (
    <View
      style={{
        backgroundColor: colors.background.white,
        borderRadius: borderRadii.md,
        alignItems: 'center',
        justifyContent: 'center',
        padding: dimensions[4],
      }}
    >
      <Image
        source={require('@assets/images/aiphotopicker/inappropriate-photo.png')}
        style={{ width: 80, height: 80 }}
      />
      <View style={{ height: dimensions[4] }} />
      <StyledText style={{ textAlign: 'center' }} variant="h3">
        {title}
      </StyledText>
      <View style={{ height: dimensions[3] }} />
      <StyledText
        style={{ color: colors.typography.onyx, textAlign: 'center' }}
        variant="b1-m"
      >
        {subTitle}
      </StyledText>

      <View style={{ height: dimensions[8] }} />
      {!!primaryCtaLabel && (
        <TouchableOpacity
          disabled={!onPrimaryCtaPress}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onPress={onPrimaryCtaPress}
        >
          <Image
            source={require('@assets/images/common/gallery.webp')}
            style={{
              width: dimensions[3],
              height: dimensions[3],
              marginRight: dimensions[2],
            }}
          />
          <StyledText style={{ color: colors.primary.yaleBlue }} variant="b1-m">
            {primaryCtaLabel}
          </StyledText>
        </TouchableOpacity>
      )}
      <View
        style={{
          height: dimensions[6],
          width: '100%',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            height: 1,
            width: '100%',
            backgroundColor: colors.divider.dividerWhiteDiv,
          }}
        />
      </View>
      {!!secondaryCtaLabel && (
        <TouchableOpacity
          disabled={!onSecondaryCtaPress}
          style={{ flexDirection: 'row', alignItems: 'center' }}
          onPress={onSecondaryCtaPress}
        >
          <Image
            source={
              primaryCtaIcon ||
              require('@assets/images/aiphotopicker/camera-blank.png')
            }
            style={{
              width: dimensions[3],
              height: dimensions[3],
              marginRight: dimensions[2],
            }}
          />
          <StyledText style={{ color: colors.primary.yaleBlue }} variant="b1-m">
            {secondaryCtaLabel}
          </StyledText>
        </TouchableOpacity>
      )}
      <View
        style={{
          height: dimensions[6],
          width: '100%',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <View
          style={{
            height: 1,
            width: '100%',
            backgroundColor: colors.divider.dividerWhiteDiv,
          }}
        />
      </View>
      {!!tertiaryCtaLabel && (
        <TouchableOpacity
          disabled={!onTertiaryCtaPress}
          style={{ flexDirection: 'row', alignItems: 'center' }}
          onPress={onTertiaryCtaPress}
        >
          {!!tertiaryCtaIcon && (
            <Image
              source={tertiaryCtaIcon}
              style={{
                width: dimensions[3],
                height: dimensions[3],
                marginRight: dimensions[2],
              }}
            />
          )}
          <StyledText
            style={{ color: colors.semantics.cinnamonRed }}
            variant="b1-m"
          >
            {tertiaryCtaLabel}
          </StyledText>
        </TouchableOpacity>
      )}
    </View>
  );
};

export default React.memo(BackToPreviousModal);
