import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from 'react-native-fast-image';
import { FlatList } from 'react-native-gesture-handler';

import {
  BackWithShaftIcon,
  OutlinedText,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';
import { dimensions } from '@foundation';

import styles from './styles';
import type { Props } from './types';

const assetsMap = [
  {
    title: 'See compatible profiles',
    description: 'based on your meme-taste, after every few meme swipes.',
    image: require('@images/chat-screen/chat_match_guide-1.webp'),
  },
  {
    title: 'React on the profile',
    description: 'Schmooze or Snooze the profile to continue swiping',
    image: require('@images/chat-screen/chat_match_guide-2.webp'),
  },
];

const gradientColors = ['#DAEEFC', '#FEFFFF'];

const ChatMatchGuide = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, 48) };
  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };
  const onPressItem = (index: number) => {
    if (index === 0) {
      navigation.navigate('SchmoozeGuide', { guideType: 'meme' });
    } else {
      navigation.navigate('SchmoozeGuide', { guideType: 'match' });
    }
  };
  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyles]}>
        <View style={styles.header}>
          <TopNavIconButton
            icon={<BackWithShaftIcon size={dimensions[4.5]} />}
            onPress={navigateToPreviousScreen}
          />
          <OutlinedText>How do you match?</OutlinedText>
        </View>
        <View>
          <FlatList
            bounces={false}
            data={assetsMap}
            keyExtractor={(_, index) => index.toString()}
            showsVerticalScrollIndicator={false}
            renderItem={({ item, index }) => {
              return (
                <Pressable
                  style={styles.itemWrapper}
                  onPress={() => onPressItem(index)}
                >
                  <LinearGradient
                    colors={gradientColors}
                    style={styles.imageWrapper}
                  >
                    <FastImage
                      resizeMode="contain"
                      source={item.image}
                      style={styles.image}
                    />
                  </LinearGradient>
                  <View style={styles.textWrapper}>
                    <StyledText variant="h4">{item.title}</StyledText>
                    <StyledText style={styles.description} variant="b2-m">
                      {item.description}
                    </StyledText>
                  </View>
                </Pressable>
              );
            }}
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default ChatMatchGuide;
