import { Pressable, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import FastImage from '@d11/react-native-fast-image';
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
import type { IAsset, Props } from './types';
import { useMemo } from 'react';
import { useUserDetailsQuery } from '@hooks';
import { getAge } from '@utils';

const gradientColors = ['#DAEEFC', '#FEFFFF'];

const ChatMatchGuide = ({ navigation, route }: Props) => {
  const { data: dob = '' } = useUserDetailsQuery({
    select: (data) => data.dob,
  });
  const age = getAge(new Date(dob));
  const isUnderage = age ? age < 18 : false;
  const assetsMap: IAsset[] = useMemo(() => {
    const { screen } = route.params;
    return [
      {
        title:
          screen === 'chat'
            ? isUnderage
              ? 'See BFF suggestions'
              : 'See compatible profiles'
            : 'Memes Interaction',
        description:
          screen === 'chat'
            ? 'based on your meme-taste, after every few meme swipes.'
            : 'Learn how to interact with memes',
        image: require('@images/chat-screen/chat_match_guide-1.webp'),
        key: 'meme',
      },
      {
        title:
          screen === 'chat' ? 'React on the profile' : 'Match recommendation',
        description:
          screen === 'chat'
            ? 'Schmooze or Snooze the profile to continue swiping'
            : 'Learn how you match on schmooze',
        image: require('@images/chat-screen/chat_match_guide-2.webp'),
        key: 'match',
      },
      {
        title: `It’s a ${isUnderage ? 'BFF' : 'match'} if you both Schmooze`,
        description: 'And then you can slide into their DMs',
        image: require('@images/chat-screen/chat_match_guide-3.webp'),
        key: 'schmooze',
      },
    ];
  }, [isUnderage, route.params]);

  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, 48) };

  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const pageTitle =
    route.params.screen === 'chat' ? 'How do you match?' : 'Schmooze Guide';

  const onPressItem = (key: 'schmooze' | 'match' | 'meme') => {
    navigation.navigate('SchmoozeGuide', { guideType: key });
  };
  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyles]}>
        <View style={styles.header}>
          <TopNavIconButton
            icon={<BackWithShaftIcon size={dimensions[5]} />}
            onPress={navigateToPreviousScreen}
          />
          <OutlinedText>{pageTitle}</OutlinedText>
        </View>
        <View>
          <FlatList
            bounces={false}
            data={assetsMap}
            keyExtractor={(_, index) => index.toString()}
            showsVerticalScrollIndicator={false}
            renderItem={({ item }) => {
              return (
                <Pressable
                  style={styles.itemWrapper}
                  onPress={() => onPressItem(item.key)}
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
