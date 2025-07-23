import { StyledText } from '@components';
import { borderRadii, colors, dimensions } from '@foundation';
import React from 'react';
import { Image, TouchableOpacity, View } from 'react-native';
type Props = {
    title?: string;
    onPrimaryCtaPress: () => void;
    onSecondaryCtaPress: () => void;
    onTertiaryCtaPress: () => void;
    onClose: () => void;
    primaryCtaLabel?: string;
    secondaryCtaLabel?: string;
    tertiaryCtaLabel?: string;
    primaryCtaIcon?: React.ReactNode;
    secondaryCtaIcon?: React.ReactNode;
    tertiaryCtaIcon?: React.ReactNode;
};
const BackToPreviousModal2 = ({ title, onPrimaryCtaPress, onSecondaryCtaPress, onTertiaryCtaPress, onClose, primaryCtaLabel, secondaryCtaLabel, tertiaryCtaLabel, primaryCtaIcon, secondaryCtaIcon, tertiaryCtaIcon }: Props) => {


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

            <View style={{ height: dimensions[4] }} />
            <StyledText style={{ textAlign: 'center' }} variant="h3">
                {title}
            </StyledText>
            <View style={{ height: dimensions[3] }} />


            {!!primaryCtaLabel && <TouchableOpacity
                disabled={!onPrimaryCtaPress}
                style={{ flexDirection: 'row', width: "95%", alignItems: "center", padding: dimensions[3], borderRadius: borderRadii.sm, borderColor: colors.divider.dividerWhiteDiv, borderWidth: 1 }}
                onPress={onPrimaryCtaPress}>
                {!!primaryCtaIcon && primaryCtaIcon}
                <StyledText style={{ color: colors.primary.yaleBlue }} variant='b1-m'>
                    {primaryCtaLabel}
                </StyledText>
            </TouchableOpacity>}
            <View style={{ height: dimensions[4] }} />
            {!!secondaryCtaLabel && <TouchableOpacity
                disabled={!onSecondaryCtaPress}
                style={{ flexDirection: 'row', width: "95%", alignItems: 'center', padding: dimensions[3], borderRadius: borderRadii.sm, borderColor: colors.divider.dividerWhiteDiv, borderWidth: 1 }}
                onPress={onSecondaryCtaPress}
            >
                {!!secondaryCtaIcon && secondaryCtaIcon}
                <StyledText style={{ color: colors.primary.yaleBlue }} variant="b1-m">
                    {secondaryCtaLabel}
                </StyledText>
            </TouchableOpacity>}
            <View style={{ height: dimensions[4] }} />
            {!!tertiaryCtaLabel && <TouchableOpacity
                disabled={!onTertiaryCtaPress}
                style={{ flexDirection: 'row', alignItems: 'center' }}
                onPress={onTertiaryCtaPress}
            >
                {!!tertiaryCtaIcon && <Image source={tertiaryCtaIcon} style={{ width: dimensions[3], height: dimensions[3], marginRight: dimensions[2], }} />}
                <StyledText style={{ color: colors.semantics.cinnamonRed }} variant="b1-m">
                    {tertiaryCtaLabel}
                </StyledText>
            </TouchableOpacity>}
        </View>
    );
};

export default React.memo(BackToPreviousModal2);
