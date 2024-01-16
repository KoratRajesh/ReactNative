import { View } from 'react-native';

import FastImage from 'react-native-fast-image';
import styles from './styles';
import { borderRadii, dimensions } from '@foundation';
import { StyledText } from '@components';
import { useInviteResultQuery } from '@hooks';
import { Props } from './types';

const ResultLoaderScreen = ({ navigation }: Props) => {
  const { data } = useInviteResultQuery();

  if (data) {
    setTimeout(() => {
      navigation.navigate('SwipeResult');
    }, 2000);
  }

  return (
    <View style={styles.wrapper}>
      <FastImage
        resizeMode="contain"
        source={require('@assets/images/chat-list-screen/loading.webp')}
        style={{
          marginHorizontal: dimensions[5],
          borderRadius: borderRadii['sm'],
          width: 300,
          height: 300,
          alignSelf: 'center',
        }}
      />
      <StyledText style={{ marginTop: dimensions[2] }} variant="b1-m">
        Calculating your vibe...
      </StyledText>
    </View>
  );
};

export default ResultLoaderScreen;
