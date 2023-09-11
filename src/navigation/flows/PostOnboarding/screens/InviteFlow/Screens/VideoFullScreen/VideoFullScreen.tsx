import { CrossIcon, IconButton } from '@components';
import { colors, dimensions, gridSystem } from '@foundation';
import { useIsFocused } from '@react-navigation/native';
import { ResizeMode, Video } from 'expo-av';
import FastImage from 'react-native-fast-image';
import { useState } from 'react';
import { Dimensions, Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import { Props } from './types';
const SCREEN_WIDTH = Dimensions.get('screen').width;
const SCREEN_HEIGHT = Dimensions.get('screen').height;
const VideoFullScreen = ({ navigation }: Props) => {
  const [play, setPlay] = useState(true);
  const { top } = useSafeAreaInsets();
  const headerStyle = { top: Math.max(dimensions[14], top) };
  const dismissScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const isFocused = useIsFocused();

  return (
    <View style={styles.wrapper}>
      <Pressable
        style={{ flex: 1 }}
        onPress={() => {
          setPlay(!play);
        }}
      >
        <Video
          isLooping
          resizeMode={ResizeMode.CONTAIN}
          shouldPlay={play ? isFocused : play}
          style={{ flex: 1, height: '100%', width: '100%' }}
          source={{
            uri: 'https://res.cloudinary.com/schmooze/video/upload/v1688131703/app-assets/syd_video_tlo3li.mp4',
          }}
        />
      </Pressable>
      <View
        style={[
          {
            alignItems: 'center',
            flexDirection: 'row',
            gap: dimensions[4],
            paddingHorizontal: gridSystem.screenGrid.horizontalPadding,
            position: 'absolute',
            width: '100%',
          },
          headerStyle,
        ]}
      >
        <IconButton
          icon={<CrossIcon color={colors.vampireBlack} size={dimensions[4]} />}
          size="md"
          onPress={dismissScreen}
        />
      </View>
      {!play && (
        <FastImage
          source={require('@assets/images/invite-flow/play-large.webp')}
          style={{
            height: 40,
            width: 40,
            position: 'absolute',
            top: SCREEN_HEIGHT / 2 - 20,
            left: SCREEN_WIDTH / 2 - 20,
          }}
        />
      )}
    </View>
  );
};

export default VideoFullScreen;
