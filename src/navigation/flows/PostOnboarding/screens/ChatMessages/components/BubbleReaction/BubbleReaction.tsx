import { Image } from 'expo-image';

const BubbleReaction = ({ userSent }) => {
  return (
    // <View
    //   style={[
    //     styles.wrapper,
    //     userSent
    //       ? { borderColor: colors.philippineGray }
    //       : { borderColor: COLOR },
    //   ]}
    // >
    <Image
      source={
        !userSent
          ? require('@images/chat-screen/greenheart.webp')
          : require('@images/chat-screen/greyheart.webp')
      }
      style={{
        height: 20,
        width: 20,
        resizeMode: 'contain',
      }}
    />
    // </View>
  );
};

export default BubbleReaction;
