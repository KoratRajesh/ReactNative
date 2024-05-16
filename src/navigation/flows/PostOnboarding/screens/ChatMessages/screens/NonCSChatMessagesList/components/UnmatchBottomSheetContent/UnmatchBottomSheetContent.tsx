import { BaseButton, StyledText } from '@components';
import { colors, dimensions } from '@foundation';

import FastImage from 'react-native-fast-image';
import { View } from 'react-native';
import styles from './styles';

import { Props } from './types';
import { useState } from 'react';

const UnmatchBottomSheetContent = ({ onUnmatch }: Props) => {
  const [loading, setLoading] = useState(false);
  return (
    <View style={styles.wrapper}>
      <FastImage
        resizeMode="contain"
        source={require('@images/chat-screen/unmatch.webp')}
        style={{
          width: 200,
          height: 85,

          marginBottom: dimensions[1],
        }}
      />
      <StyledText
        variant="h4"
        style={{
          textAlign: 'center',
        }}
      >
        Are you sure you want to unmatch this user?
      </StyledText>
      <StyledText
        variant="b1-m"
        style={{
          textAlign: 'center',
          color: colors._newColors.typography.onyx,
        }}
      >
        This means neither of you will see or contact each other on schmooze
        again
      </StyledText>
      <View style={styles.buttonWrapper}>
        <BaseButton
          isLoading={loading}
          label="Unmatch"
          onPress={() => {
            onUnmatch();
            setLoading(true);
          }}
        />
      </View>
    </View>
  );
};

export default UnmatchBottomSheetContent;
