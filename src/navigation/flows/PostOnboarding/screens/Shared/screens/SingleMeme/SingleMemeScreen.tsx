import { Pressable, View } from 'react-native';
import {
  BlurView,
  BookmarkIcon,
  CrossIcon,
  Divider,
  ShareIcon,
  Show,
  StyledText,
  TopNavIconButton,
} from '@components';
import type { Props } from './types';
import { styles } from './styles';
import { colors, dimensions } from '@foundation';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
// import { useMemeShareSheet } from '@navigation/flows/PostOnboarding/screens/Home/screens/MemeSwipe/providers';

const SingleMemeScreen = ({ navigation, route }: Props) => {
  //   const { showSheet } = useMemeShareSheet();

  const { top } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };

  const closeModal = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  return (
    <Pressable style={styles.modalWrapper} onPress={closeModal}>
      <View style={styles.backgroundWrapper}>
        <BlurView style={styles.background} />
      </View>
      <View style={[styles.wrapper, wrapperStyles]}>
        <View style={styles.header}>
          <TopNavIconButton
            icon={<CrossIcon color={colors.steelBlue} size={dimensions[4]} />}
            onPress={closeModal}
          />
          <Show when={!!true}>
            <StyledText variant="h2">Your Memes</StyledText>
          </Show>
        </View>
        <Image
          contentFit="contain"
          source={route.params.meme.url}
          style={{ flex: 1 }}
        />
        <View style={{ alignItems: 'center' }}>
          <Divider />
          <View style={styles.footer}>
            <Pressable
              style={styles.footerButton}
              onPress={() => console.log('share press')}
            >
              <ShareIcon color={colors.white} size={dimensions[6]} />
              <StyledText style={styles.footerText} variant="h4">
                Share
              </StyledText>
            </Pressable>
            <View style={styles.pipe} />
            <Pressable
              style={styles.footerButton}
              onPress={() => console.log('bookmark press')}
            >
              <BookmarkIcon color={colors.white} size={dimensions[6]} />
              <StyledText style={styles.footerText} variant="h4">
                Bookmark
              </StyledText>
            </Pressable>
          </View>
        </View>
      </View>
    </Pressable>
  );
};

export default SingleMemeScreen;
