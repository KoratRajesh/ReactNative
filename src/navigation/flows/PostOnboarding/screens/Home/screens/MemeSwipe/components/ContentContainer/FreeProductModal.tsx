import { PrimaryButton, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { borderRadii, colors, dimensions } from '@foundation';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { View } from 'react-native';
import { Action, FreeProductModalData } from './types';

const FreeProductModal = React.memo(
  ({
    data,
    handleAction,
  }: {
    data: FreeProductModalData | null;
    handleAction: (action?: Action) => void;
  }) => {
    if (!data) {
      return null;
    }
    const { genericHeaderImage, title, info, button } = data;
    return (
      <LinearGradient
        colors={['#DBEDFF', '#FFFFFF']}
        end={[0, 1]}
        locations={[0, 1]}
        start={[0, 0]}
        style={{
          paddingHorizontal: dimensions[5],
          paddingBottom: dimensions[8],
          alignItems: 'center',
        }}
      >
        {!!genericHeaderImage && (
          <FastImage
            source={{ uri: genericHeaderImage.url }}
            style={{
              width: 181,
              height: 160,
              ...(genericHeaderImage.style || {}),
            }}
          />
        )}

        {!!title && (
          <StyledText
            style={{ textAlign: 'center', marginTop: dimensions[5] }}
            variant="h3"
          >
            {title}
          </StyledText>
        )}
        {!!info && (
          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              backgroundColor: colors.background.white,
              marginTop: dimensions[5],
              padding: dimensions[1],
              borderRadius: borderRadii.sm,
            }}
          >
            {!!info.icon && (
              <FastImage
                source={{ uri: info.icon }}
                style={{ width: 24, height: 24, marginRight: dimensions[2] }}
              />
            )}
            <StyledText
              style={{ color: colors.typography.onyx }}
              variant="c1-m"
            >
              {info.title}
            </StyledText>
          </View>
        )}
        {!!button && (
          <View style={{ marginTop: dimensions[5] }}>
            <PrimaryButton
              borderWidth={0}
              label={button.title}
              size="md"
              icon={
                <FastImage
                  source={{ uri: button.icon }}
                  style={{ width: dimensions[4], height: dimensions[4] }}
                />
              }
              onPress={() => {
                handleAction(button.action);
              }}
            />
          </View>
        )}
      </LinearGradient>
    );
  }
);

export default FreeProductModal;
