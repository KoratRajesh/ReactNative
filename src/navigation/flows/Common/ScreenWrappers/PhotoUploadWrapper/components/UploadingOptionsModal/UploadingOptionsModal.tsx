import { ArrowIcon, BotIcon, Show, StyledText } from '@components';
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
          showTopBadge
          badgeIcon={<BotIcon color={colors.background.tidalGreen} size={12} />}
          iconSource={require('@assets/images/photo-picker/ai-picker.webp')}
          subTitle="Use AI to pick your photos"
          title="AI photo selector"
          topBadgeTitle="UPLOAD WITH OUR AI"
          variant="green"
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
  variant = 'white',
  topBadgeTitle,
  badgeIcon,
  showTopBadge = false,
}: OptionsProps) => {
  const borderGradient =
    variant === 'green' ? ['#E5EEC8', '#CAD4AB'] : ['#E1EDF4', '#BDD5E5'];
  const greenBG = '#EFF6D8';

  return (
    <Pressable
      style={[styles.cardWrap, showTopBadge && { paddingTop: 24 }]}
      onPress={onPress}
    >
      <Show when={showTopBadge}>
        <View style={styles.topBadge}>
          <LinearGradient
            colors={['#03253A', '#093B5D']}
            style={styles.gradientBg}
          />
          {badgeIcon ? badgeIcon : null}
          {topBadgeTitle ? (
            <StyledText style={styles.badgeTitle} variant="c1">
              {topBadgeTitle}
            </StyledText>
          ) : null}
        </View>
      </Show>
      <View style={styles.cardInsideWrap}>
        <LinearGradient colors={borderGradient} style={styles.gradientBg} />
        <View
          style={[
            styles.card,
            variant === 'green' && {
              backgroundColor: colors.greenShades.gShadesGreen_10,
            },
          ]}
        >
          <View
            style={[
              styles.cardIconWrap,
              variant === 'green' && { backgroundColor: greenBG },
            ]}
          >
            <FastImage
              resizeMode="contain"
              source={iconSource}
              style={styles.tileLeftIcon}
            />
          </View>
          <View style={styles.cardInfo}>
            <View style={styles.cardTitleWrap}>
              <StyledText style={styles.cardTitle} variant="h4">
                {title}
              </StyledText>
              <Show when={showNewTag}>
                <View style={styles.newTag}>
                  <StyledText style={styles.newTagText} variant="c1-m">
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
      </View>
    </Pressable>
  );
};

export default UploadingOptionsModal;
