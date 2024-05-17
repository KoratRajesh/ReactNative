import FastImage from 'react-native-fast-image';

const BubbleReaction = ({ userSent }) => {
  return (
    // <View
    //   style={[
    //     styles.wrapper,
    //     userSent
    //       ? { borderColor: colors._newColors.typography.tDisabled }
    //       : { borderColor: COLOR },
    //   ]}
    // >
    <FastImage
      resizeMode="contain"
      source={
        !userSent
          ? require('@images/chat-screen/greenheart.webp')
          : require('@images/chat-screen/greyheart.webp')
      }
      style={{
        height: 20,
        width: 20,
      }}
    />
    // </View>
  );
};

export default BubbleReaction;
