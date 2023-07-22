import { View } from 'react-native';

import { Image } from 'expo-image';

import { StyledText } from '@components';

import styles from './styles';

const NoResultsFallback = () => {
  return (
    <View style={styles.wrapper}>
      <Image
        source={require('@images/all-chats-screen/no-results.webp')}
        style={styles.image}
      />
      <StyledText variant="h4">No results found!</StyledText>
    </View>
  );
};

export default NoResultsFallback;
