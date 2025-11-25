import { PrimaryButton, StyledText } from '@components';
import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { View } from 'react-native';
import styles, { getFreeProductHeaderImageStyle } from './styles';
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
        style={styles.freeProductGradient}
      >
        {!!genericHeaderImage && (
          <FastImage
            source={{ uri: genericHeaderImage.url }}
            style={getFreeProductHeaderImageStyle(
              typeof genericHeaderImage.style === 'object' &&
                genericHeaderImage.style !== null &&
                !Array.isArray(genericHeaderImage.style)
                ? genericHeaderImage.style
                : undefined
            )}
          />
        )}

        {!!title && (
          <StyledText style={styles.freeProductTitle} variant="h3">
            {title}
          </StyledText>
        )}
        {!!info && (
          <View style={styles.freeProductInfoContainer}>
            {!!info.icon && (
              <FastImage
                source={{ uri: info.icon }}
                style={styles.freeProductInfoIcon}
              />
            )}
            <StyledText style={styles.freeProductInfoText} variant="c1-m">
              {info.title}
            </StyledText>
          </View>
        )}
        {!!button && (
          <View style={styles.freeProductButtonContainer}>
            <PrimaryButton
              borderWidth={0}
              label={button.title}
              size="md"
              icon={
                <FastImage
                  source={{ uri: button.icon }}
                  style={styles.freeProductButtonIcon}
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
