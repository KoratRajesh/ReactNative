import { View } from 'react-native';

import FastImage from '@d11/react-native-fast-image';

import { StyledText } from '@components';

import styles from './styles';
import React from 'react';

const NoResultsFallback = () => {
  return (
    <View style={styles.wrapper}>
      <FastImage
        source={require('@images/all-chats-screen/no-results.webp')}
        style={styles.image}
      />
      <StyledText variant="h4">No results found!</StyledText>
    </View>
  );
};

export default React.memo(NoResultsFallback);
