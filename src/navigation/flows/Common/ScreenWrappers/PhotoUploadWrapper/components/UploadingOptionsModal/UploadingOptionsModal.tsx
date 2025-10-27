import { ArrowIcon, Show, StyledText } from '@components';
import { OptionsProps, Props } from './types';
import { Pressable, View } from 'react-native';

import FastImage from '@d11/react-native-fast-image';
import { LinearGradient } from 'expo-linear-gradient';
import { colors } from '@foundation';
import { styles } from './styles';

const UploadingOptionsModal = ({
  onAiPhotoPress,
  onGalleryPress,
  onCameraPress,
  showAiPhotoOption = true,
}: Props) => {
  return (
    <View style={styles.wrapper}>
      {showAiPhotoOption ? (
        <UploadingOptionsTile
          showNewTag
          iconSource={require('@assets/images/photo-picker/ai-picker.webp')}
          subTitle="Use AI to pick your photos"
          title="AI photo selector"
          onPress={onAiPhotoPress}
        />
      ) : null}
      <UploadingOptionsTile
        iconSource={require('@assets/images/photo-picker/gallery-round.webp')}
        subTitle="Pick your photos manually"
        title="Upload from gallery"
        onPress={onGalleryPress}
      />
      <UploadingOptionsTile
        iconSource={require('@assets/images/photo-picker/camera.webp')}
        subTitle="Take a selfie & upload"
        title="Open Camera"
        onPress={onCameraPress}
      />
    </View>
  );
};

const UploadingOptionsTile = ({
  title,
  subTitle,
  onPress,
  showNewTag = false,
  iconSource,
}: OptionsProps) => {
  return (
    <Pressable style={styles.cardWrap} onPress={onPress}>
      <LinearGradient
        colors={['#E1EDF4', '#BDD5E5']}
        locations={[0, 1]}
        style={styles.gradientBg}
      />
      <View style={styles.card}>
        <View style={styles.cardIconWrap}>
          <FastImage
            resizeMode="contain"
            source={iconSource}
            style={{
              aspectRatio: 1,
              height: 24,
            }}
          />
        </View>
        <View style={styles.cardInfo}>
          <View style={styles.cardTitleWrap}>
            <StyledText style={styles.cardTitle} variant="h4">
              {title}
            </StyledText>
            <Show when={showNewTag}>
              <View style={styles.newTag}>
                <StyledText
                  style={{ color: colors.background.tidalGreen }}
                  variant="c1-m"
                >
                  New
                </StyledText>
              </View>
            </Show>
          </View>
          <StyledText style={styles.cardSubTitle} variant="b2-m">
            {subTitle}
          </StyledText>
        </View>
        <ArrowIcon
          color={colors.primary.yaleBlue}
          size={18}
          strokeWidth={2.4}
        />
      </View>
    </Pressable>
  );
};

export default UploadingOptionsModal;
