import { BackWithShaftIcon, TopNavIconButton } from '@components';
import { dimensions } from '@foundation';
import { useNavigation, useRoute } from '@react-navigation/native';
import { View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { WebView } from 'react-native-webview';

const WebViewScreen = () => {
  const route = useRoute();
  const navigation = useNavigation();
  const successUrl = route.params?.['successUrl'];
  const url = route.params!['url'];
  const { top, bottom } = useSafeAreaInsets();

  const showBackButton = route.params?.['showBackButton'] ?? false;
  const wrapperStyle: ViewStyle = {
    paddingTop: Math.max(top, dimensions[12]),
    paddingHorizontal: dimensions[5],
    alignItems: 'center',
    flexDirection: 'row',
    gap: dimensions[2],
  };

  return (
    <View style={{ flex: 1 }}>
      {showBackButton ? (
        <View style={wrapperStyle}>
          <TopNavIconButton
            icon={<BackWithShaftIcon size={dimensions[5]} />}
            onPress={() => navigation.goBack()}
          />
        </View>
      ) : null}
      <WebView
        source={{ uri: url }}
        style={{
          flex: 1,
          marginTop: showBackButton ? dimensions[3] : top,
          marginBottom: bottom,
        }}
        onNavigationStateChange={(e) => {
          if (e.url === successUrl) {
            navigation.goBack();
          }
        }}
      />
    </View>
  );
};

export default WebViewScreen;
