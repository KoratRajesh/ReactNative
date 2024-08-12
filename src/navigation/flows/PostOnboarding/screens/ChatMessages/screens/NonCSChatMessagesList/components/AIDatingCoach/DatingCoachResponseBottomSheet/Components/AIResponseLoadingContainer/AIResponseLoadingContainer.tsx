import LottieView from 'lottie-react-native';
import { View } from 'react-native';

const AIResponseLoadingContainer = () => {
  return (
    <View>
      <LottieView
        source={require('@lottie/ai-chat/genie-typing.json')}
        style={{
          height: 48,
          width: 140,
        }}
      />
    </View>
  );
};

export default AIResponseLoadingContainer;
