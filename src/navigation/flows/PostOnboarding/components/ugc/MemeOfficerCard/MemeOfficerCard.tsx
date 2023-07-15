import { Pressable, View } from 'react-native';
import { styles } from './styles';
import { BaseButton, Show, StyledText, UploadIcon } from '@components';
import FeaturedTitle from '../FeaturedTitle';
import * as FileSystem from 'expo-file-system';

import type {
  CreateHandleButtonProps,
  FeaturedCreatorFlowProps,
  Props,
  UploadMemesButtonProps,
} from './types';
import EngagementCard from '../EngagementCard';
import { colors, dimensions } from '@foundation';
import ImageCropPicker from 'react-native-image-crop-picker';

const MemeOfficerCard = ({
  user,
  navigateToCreateHandle,
  navigateToAddMemes,
  navigateToMemeProfile,
  parent = 'user profile',
}: Props) => {
  const backgroundStyles = {
    backgroundColor: parent === 'meme swipe' ? colors.white : colors.paleBlue,
  };
  const onPressUpload = async () => {
    const memes = await ImageCropPicker.openPicker({
      mediaType: 'any',
      compressImageQuality: 1,
      includeBase64: true,
      multiple: true,
      maxFiles: 4,
      minFiles: 1,
    });
    const images = await Promise.all(
      memes.map(async (img) => {
        const base64 = await FileSystem.readAsStringAsync(img.path, {
          encoding: 'base64',
        });
        return {
          path: img.path,
          mime: img.mime,
          data: base64,
        };
      })
    );
    navigateToAddMemes(images.slice(0, 4));
  };

  return (
    <Pressable
      style={[styles.container, backgroundStyles]}
      onPress={navigateToMemeProfile}
    >
      <View style={styles.innerWrapper}>
        <FeaturedTitle
          navigateToMemeProfile={navigateToMemeProfile}
          state={user.state}
          type={user.type}
        />
        <EngagementCard
          badgeUrl={user.badgeUrl}
          parent={parent}
          rightSwipes={user.engagementMetrics.rightSwipes}
          totalMemes={user.totalMemes}
          type={user.type}
        />
        <Show
          when={user.type === 'UGC_FEATURED_CREATOR'}
          fallback={
            <StyledText style={styles.metaText} variant="b1-m">
              Upload the funniest memes every day into our Memeverse
            </StyledText>
          }
        >
          <StyledText style={styles.metaText} variant="b1-m">
            Welcome to Schmooze’s creator program! Get started with your own
            exclusive creator handle :{`)`}
          </StyledText>
        </Show>
      </View>
      <Show
        when={user.type === 'UGC_NORMAL_CREATOR'}
        fallback={
          <FeaturedCreatorFlow
            hasHandle={!!user.handleName}
            navigateToCreateHandle={navigateToCreateHandle}
            onPressUpload={onPressUpload}
          />
        }
      >
        <UploadMemesButton onPressUpload={onPressUpload} />
      </Show>
    </Pressable>
  );
};

const FeaturedCreatorFlow = ({
  hasHandle,
  onPressUpload,
  navigateToCreateHandle,
}: FeaturedCreatorFlowProps) => {
  return (
    <Show
      fallback={<UploadMemesButton onPressUpload={onPressUpload} />}
      when={!hasHandle}
    >
      <CreateHandleButton navigateToCreateHandle={navigateToCreateHandle} />
    </Show>
  );
};

const CreateHandleButton = ({
  navigateToCreateHandle,
}: CreateHandleButtonProps) => {
  return (
    <View>
      <BaseButton
        label="Create a Meme Handle"
        onPress={navigateToCreateHandle}
      />
    </View>
  );
};

const UploadMemesButton = ({ onPressUpload }: UploadMemesButtonProps) => {
  return (
    <View style={{ alignItems: 'flex-end' }}>
      <BaseButton
        icon={<UploadIcon size={dimensions[4]} />}
        label="Upload a meme"
        size="sm"
        onPress={onPressUpload}
      />
    </View>
  );
};
export default MemeOfficerCard;
