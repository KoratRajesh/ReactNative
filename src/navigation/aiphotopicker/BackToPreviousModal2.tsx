import { StyledText } from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import React from 'react';
import { TouchableOpacity, View } from 'react-native';
type Props = {
  title?: string;
  onPrimaryCtaPress: () => void;
  onSecondaryCtaPress?: () => void;
  onTertiaryCtaPress: () => void;
  onClose: () => void;
  primaryCtaLabel?: string;
  secondaryCtaLabel?: string;
  secondaryCtaColor?: string;
  tertiaryCtaLabel?: string;
  primaryCtaIcon?: React.ReactNode;
  secondaryCtaIcon?: React.ReactNode;
  tertiaryCtaIcon?: React.ReactNode;
  tertiaryCtaLabelColor?: string;
  isTertiaryCtaWithBorder?: boolean;
};
const BackToPreviousModal2 = ({
  title,
  onPrimaryCtaPress,
  onSecondaryCtaPress,
  onTertiaryCtaPress,
  primaryCtaLabel,
  secondaryCtaLabel,
  secondaryCtaColor,
  tertiaryCtaLabel,
  primaryCtaIcon,
  secondaryCtaIcon,
  tertiaryCtaIcon,
  tertiaryCtaLabelColor,
  isTertiaryCtaWithBorder,
}: Props) => {
  return (
    <View
      style={{
        backgroundColor: colors.background.white,
        borderRadius: borderRadii.md,
        alignItems: 'center',
        justifyContent: 'center',
        paddingHorizontal: dimensions[4],
        paddingVertical: dimensions[5],
        gap: dimensions[5],
      }}
    >
      <StyledText style={{ textAlign: 'center' }} variant="h3">
        {title}
      </StyledText>
      {!!primaryCtaLabel && (
        <TouchableOpacity
          disabled={!onPrimaryCtaPress}
          style={{
            flexDirection: 'row',
            width: '100%',
            alignItems: 'center',
            padding: dimensions[3],
            borderRadius: borderRadii.sm,
            borderColor: colors.divider.dividerWhiteDiv,
            borderWidth: 1,
          }}
          onPress={onPrimaryCtaPress}
        >
          {!!primaryCtaIcon && primaryCtaIcon}
          <StyledText style={{ color: colors.primary.yaleBlue }} variant="b1-m">
            {primaryCtaLabel}
          </StyledText>
        </TouchableOpacity>
      )}
      {!!secondaryCtaLabel && (
        <TouchableOpacity
          disabled={!onSecondaryCtaPress}
          style={{
            flexDirection: 'row',
            width: '100%',
            alignItems: 'center',
            padding: dimensions[3],
            borderRadius: borderRadii.sm,
            borderColor: colors.divider.dividerWhiteDiv,
            borderWidth: 1,
          }}
          onPress={onSecondaryCtaPress}
        >
          {!!secondaryCtaIcon && secondaryCtaIcon}
          <StyledText
            style={{ color: secondaryCtaColor || colors.primary.yaleBlue }}
            variant="b1-m"
          >
            {secondaryCtaLabel}
          </StyledText>
        </TouchableOpacity>
      )}
      {!!tertiaryCtaLabel && (
        <TouchableOpacity
          disabled={!onTertiaryCtaPress}
          style={[
            { flexDirection: 'row', alignItems: 'center' },
            isTertiaryCtaWithBorder && {
              width: '100%',
              padding: dimensions[3],
              borderRadius: borderRadii.sm,
              borderColor: colors.divider.dividerWhiteDiv,
              borderWidth: 1,
            },
          ]}
          onPress={onTertiaryCtaPress}
        >
          {!!tertiaryCtaIcon && tertiaryCtaIcon}
          <StyledText
            variant="b1-m"
            style={{
              color: tertiaryCtaLabelColor || colors.semantics.cinnamonRed,
            }}
          >
            {tertiaryCtaLabel}
          </StyledText>
        </TouchableOpacity>
      )}
    </View>
  );
};

export default React.memo(BackToPreviousModal2);
