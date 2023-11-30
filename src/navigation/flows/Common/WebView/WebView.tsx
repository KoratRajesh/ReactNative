import { useNavigation, useRoute } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { WebView } from 'react-native-webview';

const WebViewScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const successUrl = route.params!['successUrl'];
  const url = route.params!['url'];
  const { top, bottom } = useSafeAreaInsets();

  return (
    <WebView
      source={{ uri: url }}
      style={{
        flex: 1,
        marginTop: top,
        marginBottom: bottom,
      }}
      onNavigationStateChange={(e) => {
        console.log(e, successUrl);
        if (e.url === successUrl) {
          navigation.goBack();
        }
      }}
    />
  );
};

export default WebViewScreen;
