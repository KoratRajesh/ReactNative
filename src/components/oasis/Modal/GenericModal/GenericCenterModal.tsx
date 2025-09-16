import StyledText from '@components/oasis/StyledText';
import FastImage from '@d11/react-native-fast-image';
import { PrimaryButton } from '@components/oasis/Button';
import { GenericCenterModalProps } from './types';
import { CenterModal } from '@components';
import React from 'react';
import { View } from 'react-native';
import styles from './styles';
import { dimensions } from '@foundation';

const GenericCenterModal = React.memo(
  ({
    ref,
    imageSource,
    title,
    primaryCtaTitle,
    secondaryCTATitle,
    primaryCtaAction,
    secondaryCtaAction,
  }: GenericCenterModalProps) => {
    return (
      <CenterModal ref={ref}>
        <View style={styles.container}>
          {!!imageSource && (
            <FastImage source={{ uri: imageSource }} style={styles.image} />
          )}
          {!!title && (
            <StyledText style={styles.title} variant="h4">
              {title}
            </StyledText>
          )}
          <View style={{ height: dimensions[4] }} />
          {!!primaryCtaTitle && (
            <View style={styles.primaryButtonContainer}>
              <PrimaryButton
                borderWidth={0}
                label={primaryCtaTitle}
                size="md"
                onPress={primaryCtaAction}
              />
            </View>
          )}
          <View style={{ height: dimensions[3] }} />
          {!!secondaryCTATitle && (
            <StyledText
              style={styles.secondaryText}
              onPress={secondaryCtaAction}
            >
              {secondaryCTATitle}
            </StyledText>
          )}
        </View>
      </CenterModal>
    );
  }
);

export default GenericCenterModal;
