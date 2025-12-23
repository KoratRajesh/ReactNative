import { PrimaryButton, Show, StyledText } from '@components';
import { Pressable, View } from 'react-native';
import FastImage from '@d11/react-native-fast-image';
import { styles } from './styles';
import React from 'react';

export type Props = {
  onClose: () => void;
  title: string;
  subtitle: string;
  body?: string;
};

const ReferrelRewardsModal = ({
  onClose,
  title,
  subtitle,
  body = '',
}: Props) => {
  return (
    <View style={styles.wrapper}>
      <Pressable style={styles.backgroundWrapper} onPress={onClose} />
      <View style={styles.insideWrapper}>
        <FastImage
          resizeMode="contain"
          source={require('@images/poke/poke-circle.webp')}
          style={styles.image}
        />
        <View style={styles.textGroup}>
          <StyledText style={styles.title} variant="h3">
            {title}
          </StyledText>
          <StyledText style={styles.subtitle}>{subtitle}</StyledText>
        </View>
        <Show when={body.length > 0}>
          <View style={styles.infoWrap}>
            <StyledText style={styles.greenInfo} variant="b2-m">
              {body}
            </StyledText>
          </View>
        </Show>
        <PrimaryButton label={'Got it'} onPress={onClose} />
      </View>
    </View>
  );
};

export default React.memo(ReferrelRewardsModal);
