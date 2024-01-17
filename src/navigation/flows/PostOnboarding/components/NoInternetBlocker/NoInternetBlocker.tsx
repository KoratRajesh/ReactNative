import { BaseButton, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { convertBase100ToHex } from '@utils';
import FastImage from 'react-native-fast-image';
import { Pressable, View } from 'react-native';

const NoInternetBlocker = () => {
  return (
    <Pressable
      style={{
        flex: 1,
        width: '100%',
        height: '100%',
        backgroundColor: colors.black + convertBase100ToHex(80),
      }}
    >
      <View
        style={{
          position: 'absolute',
          bottom: 0,
          width: '100%',
          alignItems: 'center',
          backgroundColor: colors.white,
          gap: dimensions[3],
          padding: dimensions[5],
        }}
      >
        <FastImage
          resizeMode="cover"
          source={require('@gif/common/what-confused.gif')} // asset change
          style={{
            width: '100%',
            height: 250,
            borderRadius: 20,
          }}
        />
        <StyledText>
          {`Oops! It looks like you're not connected to the Internet. Please reconnect and try again`}
        </StyledText>
        <BaseButton label="Retry" size="sm" />
      </View>
    </Pressable>
  );
};

export default NoInternetBlocker;
