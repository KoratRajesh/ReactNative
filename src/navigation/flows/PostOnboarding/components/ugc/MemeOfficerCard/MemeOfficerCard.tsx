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
import { AnalyticsManager, EventEnum } from '@managers';
import { CreatorInfo } from '@navigation/flows/PostOnboarding/screens/UGC/components';
import {
  useFetchInitData,
  useUploadMemesFromGallery,
  useFetchUgcProfile,
} from '@hooks';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileOverview/types';
const MemeOfficerCard = ({
  user,
  navigateToCreateHandle,
  navigateToAddMemes,
  navigateToMemeProfile,
  parent = 'user profile',
}: Props) => {
  const navigation = useNavigation<NavigationProp>();
  const { data: ugcProfile } = useFetchUgcProfile({
    select: (data) => data.ugcUser,
  });

  const { getMemeFromGallery } = useUploadMemesFromGallery();

  const { data: config } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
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
    const isUploadingFirstTime = ugcProfile?.state === 'NO_UGC_MEME_UPLOADED';
    const maxFiles = isUploadingFirstTime ? 1 : 4;

    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Upload A Meme',
    });
    const images = await getMemeFromGallery({
      maxFiles: maxFiles,
      canUploadVideo: user.permissions.uploads.video,
    });
    if (images) navigateToAddMemes(images.slice(0, maxFiles));
  };

  const isEligible = () => {
    if (user.type === 'UGC_FEATURED_CREATOR') {
      if (user.handleName) {
        return true;
      } else {
        return false;
      }
    } else {
      if (!config?.ugcTncAccepted) {
        return false;
      } else {
        return true;
      }
    }
  };
  const showButton = isEligible();

  const onPressCard = () => {
    if (showButton) {
      navigateToMemeProfile();
    } else if (
      user.type === 'UGC_FEATURED_CREATOR' &&
      !config?.ugcTncAccepted
    ) {
      navigation.navigate('UGC', { screen: 'TnC' });
    }
  };

  return (
    <Pressable
      style={[styles.container, backgroundStyles]}
      onPress={onPressCard}
    >
      <View style={styles.innerWrapper}>
        <FeaturedTitle
          navigateToMemeProfile={navigateToMemeProfile}
          showButton={showButton}
          type={user.type}
        />
        <EngagementCard
          badgeUrl={user.badgeUrl}
          parent={parent}
          rightSwipes={user.engagementMetrics.rightSwipes}
          totalMemes={user.liveMemes}
          type={user.type}
        />
        <Show when={!!user.handleName}>
          <CreatorInfo
            handleName={user.handleName}
            type={user.type}
            usersReached={user.engagementMetrics.usersReached}
          />
        </Show>
        <Show when={!showButton}>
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
            hasHandle={!user.handleName}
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
      when={!!hasHandle}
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
