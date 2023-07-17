import { Pressable, View } from 'react-native';
import { styles } from './styles';
import { BaseButton, Show, StyledText, UploadIcon } from '@components';
import FeaturedTitle from '../FeaturedTitle';

import type {
  CreateHandleButtonProps,
  FeaturedCreatorFlowProps,
  Props,
  UploadMemesButtonProps,
} from './types';
import EngagementCard from '../EngagementCard';
import { colors, dimensions } from '@foundation';
import { getMemeFromGallery } from '@utils';
import { AnalyticsManager, EventEnum } from '@managers';

const MemeOfficerCard = ({
  user,
  navigateToCreateHandle,
  navigateToAddMemes,
  navigateToMemeProfile,
  parent = 'user profile',
}: Props) => {
  const onCreateHandle = () => {
    AnalyticsManager.logEvent({
      eventType: EventEnum.UGCPopUp,
      eventName: 'Create a meme handle',
    });
    navigateToCreateHandle();
  };
  const backgroundStyles = {
    backgroundColor: parent === 'meme swipe' ? colors.white : colors.paleBlue,
  };
  const onPressUpload = async () => {
    const images = await getMemeFromGallery({ maxFiles: 4 });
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
        <Show when={user.totalMemes < 1}>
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
        </Show>
      </View>
      <Show
        when={user.type === 'UGC_NORMAL_CREATOR'}
        fallback={
          <FeaturedCreatorFlow
            hasHandle={!!user.handleName}
            navigateToCreateHandle={onCreateHandle}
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
