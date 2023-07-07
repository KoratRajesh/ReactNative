import { View } from 'react-native';
import { colors, dimensions } from '@foundation';
import {
  BackWithShaftIcon,
  BaseButton,
  CrossIcon,
  IconButton,
  PlusIcon,
  ScreenFrame,
  StyledText,
  TopNavIconButton,
} from '@components';

import type { CrossButtonProps, Props } from './types';
import { styles } from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';

const AddTag = ({ route }: Props) => {
  console.log(route.params.images[0].path);

  const { top, bottom } = useSafeAreaInsets();
  const wrapperStyles = { paddingTop: Math.max(top, dimensions[12]) };
  const buttonWrapperStyle = { paddingBottom: Math.max(bottom, dimensions[6]) };

  const renderedExtraMemes = route.params.images.map((item) => {
    return (
      <View
        key={item.path}
        style={{
          width: 60,
          aspectRatio: 1,
          borderRadius: 8,
          marginRight: 16,
          borderWidth: 2,
          borderColor: colors.steelBlue,
        }}
      >
        <Image source={item.path} style={{ flex: 1, borderRadius: 8 }} />
      </View>
    );
  });

  return (
    <ScreenFrame colors={[colors.white, colors.white]}>
      <View style={[styles.wrapper, wrapperStyles, buttonWrapperStyle]}>
        <View style={styles.header}>
          <TopNavIconButton
            icon={
              <BackWithShaftIcon
                color={colors.steelBlue}
                size={dimensions[4]}
              />
            }
          />
          <StyledText variant="h2">Tag the memes</StyledText>
        </View>
        <View style={styles.innerWrapper}>
          <StyledText style={styles.metaText} variant="b2-m">
            Tap to give the best experience to fellow users
          </StyledText>
          <View style={styles.memeContainer}>
            <View>
              <Image
                source={route.params.images[0].path}
                style={styles.topMeme}
              />
              <CrossButton onPress={() => console.log('hey there')} />
            </View>
            <StyledText style={styles.metaText}>Meme 1 of 3</StyledText>
          </View>
          <View style={styles.addTagSection}>
            <StyledText variant="h4">What is this meme about?</StyledText>
            <StyledText style={styles.addTagMetaText} variant="b2-m">
              Add upto 3 tags
            </StyledText>
            <BaseButton
              icon={<PlusIcon />}
              label="Add tag"
              size="sm"
              variant="steelBlue"
            />
          </View>
        </View>
      </View>
      <View
        style={{
          paddingHorizontal: 20,
          marginBottom: 8,
          flexDirection: 'row',
          gap: 0,
        }}
      >
        {renderedExtraMemes}
        <View
          style={{
            width: 60,
            aspectRatio: 1,
            borderRadius: 8,
            borderWidth: 2,
            borderColor: colors.steelBlue,
            alignItems: 'center',
            justifyContent: 'center',
            borderStyle: 'dashed',
          }}
        >
          <StyledText>Hey</StyledText>
        </View>
      </View>
      <View style={styles.footer}>
        <StyledText style={styles.footerText} variant="b2-m">
          Tag Memes to publish
        </StyledText>
        <BaseButton icon={<PlusIcon />} label="Add tag" />
      </View>
    </ScreenFrame>
  );
};

const CrossButton = ({ onPress }: CrossButtonProps) => {
  return (
    <View style={styles.crossButton}>
      <IconButton
        icon={<CrossIcon color={colors.white} size={dimensions[3]} />}
        size="sm"
        onPress={onPress}
      />
    </View>
  );
};

export default AddTag;
