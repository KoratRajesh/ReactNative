import { Pressable, View } from 'react-native';
import { styles } from './styles';
import {
  BaseButton,
  FloatingButton,
  PlusIcon,
  Show,
  StyledText,
  UploadIcon,
  UptrendIcon,
} from '@components';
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
import FastImage from 'react-native-fast-image';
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
    const tncAccepted = config?.ugcTncAccepted;
    const isNormieUser = user.type === 'UGC_NORMAL_CREATOR';
    if (!tncAccepted && isNormieUser) {
      navigation.navigate('UGC', { screen: 'TnC' });
      return;
    }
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
    } else if (user.type === 'UGC_NORMAL_CREATOR' && !config?.ugcTncAccepted) {
      navigation.navigate('UGC', { screen: 'TnC' });
    } else if (
      user.type === 'UGC_FEATURED_CREATOR' &&
      !config?.ugcTncAccepted &&
      !!user.handleName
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
        <Show
          when={
            user.state !== 'NO_UGC_MEME_UPLOADED' ||
            user.type === 'UGC_FEATURED_CREATOR'
          }
        >
          <FeaturedTitle
            hasUploaded={user.state != 'NO_UGC_MEME_UPLOADED'}
            navigateToMemeProfile={navigateToMemeProfile}
            showButton={showButton}
            type={user.type}
          />
        </Show>
        <Show
          fallback={
            <View
              style={{
                flexDirection: 'row',
                flex: 1,
                gap: 16,
                alignContent: 'center',
                alignItems: 'center',
              }}
            >
              <FastImage
                resizeMode="contain"
                source={{
                  uri: user.badgeUrl,
                }}
                style={{
                  height: 62,
                  width: 62,
                }}
              />
              <View
                style={{
                  flexDirection: 'row',
                  flex: 1,
                  gap: 8,
                }}
              >
                <View
                  style={{
                    flex: 1,
                    gap: 4,
                  }}
                >
                  <Show when={user.type === 'UGC_NORMAL_CREATOR'}>
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                      }}
                    >
                      <StyledText
                        variant="h4"
                        style={{
                          color: colors.vampireBlack,
                        }}
                      >
                        Are you a meme lord?
                      </StyledText>
                    </View>
                  </Show>
                  <StyledText
                    variant="b2-m"
                    style={{
                      color: colors.onyxBlue,
                    }}
                  >
                    {user.type === 'UGC_FEATURED_CREATOR'
                      ? `Welcome to Schmooze’s creator program! Get started with your own exclusive creator handle :)`
                      : `Upload the funniest memes and show off your sense of humor!`}
                  </StyledText>
                </View>
                <Show when={user.type === 'UGC_NORMAL_CREATOR'}>
                  <FloatingButton
                    colorScheme="blue"
                    colorVariant="gradient"
                    hasShadow={false}
                    icon={<PlusIcon color={colors.white} />}
                    size="xs"
                    onPress={onPressUpload}
                  />
                </Show>
              </View>
            </View>
          }
          when={
            (user.state != 'NO_UGC_MEME_UPLOADED' &&
              user.type === 'UGC_NORMAL_CREATOR') ||
            (user.type === 'UGC_FEATURED_CREATOR' && !!user.handleName)
          }
        >
          <EngagementCard
            badgeUrl={user.badgeUrl}
            parent={parent}
            rightSwipes={user.engagementMetrics.rightSwipes}
            totalMemes={user.liveMemes}
            type={user.type}
          />
        </Show>
        <View
          style={{
            gap: 4,
          }}
        >
          <Show when={!!user.handleName}>
            <CreatorInfo
              handleName={user.handleName}
              type={user.type}
              usersReached={user.engagementMetrics.usersReached}
            />
          </Show>
          <Show when={user.state != 'NO_UGC_MEME_UPLOADED'}>
            <View
              style={{
                flexDirection: 'row',
                flex: 1,
                alignItems: 'center',
                alignContent: 'center',
              }}
            >
              <View style={{ top: 3 }}>
                <UptrendIcon color={colors.steelBlue} />
              </View>
              <StyledText variant="b2-m">
                {user.engagementMetrics.usersReached} users reached
              </StyledText>
            </View>
          </Show>
        </View>
      </View>
      <Show
        when={
          user.type === 'UGC_FEATURED_CREATOR' &&
          user.state === 'NO_UGC_MEME_UPLOADED'
        }
      >
        <FeaturedCreatorFlow
          hasHandle={!user.handleName}
          navigateToCreateHandle={onCreateHandle}
          onPressUpload={onPressUpload}
        />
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
    <BaseButton
      label="Create your Handle"
      size="sm"
      onPress={navigateToCreateHandle}
    />
  );
};

const UploadMemesButton = ({ onPressUpload }: UploadMemesButtonProps) => {
  return (
    <View style={{}}>
      <BaseButton
        icon={<UploadIcon size={dimensions[4]} />}
        label="Upload a meme"
        size="lg"
        onPress={onPressUpload}
      />
    </View>
  );
};
export default MemeOfficerCard;
