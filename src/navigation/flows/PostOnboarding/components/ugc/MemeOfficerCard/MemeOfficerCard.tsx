import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileOverview/types';

import { styles } from './styles';
import {
  BaseButton,
  FloatingButton,
  PlusIcon,
  Show,
  StyledText,
  UploadIcon,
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

const MemeOfficerCard = ({
  navigateToCreateHandle,
  navigateToAddMemes,
  navigateToMemeProfile,
}: Props) => {
  const navigation = useNavigation<NavigationProp>();
  const { data: ugcProfile } = useFetchUgcProfile({
    select: (data) => data.ugcUser,
  });

  const noUgcMemeUploaded = ugcProfile?.state === 'NO_UGC_MEME_UPLOADED';
  const isFeaturedCreator = ugcProfile?.type === 'UGC_FEATURED_CREATOR';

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
  const onPressUpload = async () => {
    const isUploadingFirstTime = noUgcMemeUploaded;
    const tncAccepted = config?.ugcTncAccepted;
    if (!tncAccepted && !isFeaturedCreator) {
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
      canUploadVideo: ugcProfile?.permissions.uploads.video,
    });
    if (images) navigateToAddMemes(images.slice(0, maxFiles));
  };

  const isEligible = () => {
    if (isFeaturedCreator) {
      if (ugcProfile?.handleName) {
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
    } else if (!isFeaturedCreator && !config?.ugcTncAccepted) {
      navigation.navigate('UGC', { screen: 'TnC' });
    } else if (
      isFeaturedCreator &&
      !config?.ugcTncAccepted &&
      !!ugcProfile?.handleName
    ) {
      navigation.navigate('UGC', { screen: 'TnC' });
    }
  };

  return (
    <Pressable style={styles.container} onPress={onPressCard}>
      <View style={styles.innerWrapper}>
        <Show when={!noUgcMemeUploaded || isFeaturedCreator}>
          <FeaturedTitle
            hasUploaded={!noUgcMemeUploaded}
            navigateToMemeProfile={navigateToMemeProfile}
            showButton={showButton}
            type={ugcProfile?.type ?? 'UGC_NORMAL_CREATOR'}
          />
        </Show>
        <Show
          fallback={
            <View
              style={{
                flexDirection: 'row',
                flex: 1,
                gap: 16,
                alignItems: 'center',
              }}
            >
              <FastImage
                resizeMode="contain"
                source={{
                  uri: ugcProfile?.badgeUrl,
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
                  <Show when={!isFeaturedCreator}>
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                      }}
                    >
                      <StyledText variant="h4">Are you a meme lord?</StyledText>
                    </View>
                  </Show>
                  <StyledText
                    variant="b2-m"
                    style={{
                      color: colors._newColors.typography.onyx,
                      flex: 1,
                    }}
                  >
                    {isFeaturedCreator
                      ? `Welcome to Schmooze’s creator program! Get started with your own exclusive creator handle :)`
                      : `Upload the funniest memes and show off your sense of humor!`}
                  </StyledText>
                </View>
                <Show when={!isFeaturedCreator}>
                  <FloatingButton
                    colorScheme="blue"
                    colorVariant="gradient"
                    hasShadow={false}
                    icon={<PlusIcon color={colors._newColors.common.white} />}
                    size="xs"
                    onPress={onPressUpload}
                  />
                </Show>
              </View>
            </View>
          }
          when={
            (!noUgcMemeUploaded && !isFeaturedCreator) ||
            (isFeaturedCreator && !!ugcProfile?.handleName)
          }
        >
          <EngagementCard
            badgeUrl={ugcProfile?.badgeUrl ?? ''}
            rightSwipes={ugcProfile?.engagementMetrics.rightSwipes ?? ''}
            totalMemes={ugcProfile?.liveMemes ?? 0}
            type={ugcProfile?.type ?? 'UGC_NORMAL_CREATOR'}
          />
        </Show>
        <View
          style={{
            gap: 4,
          }}
        >
          <Show when={!!ugcProfile?.handleName}>
            <CreatorInfo
              handleName={ugcProfile?.handleName ?? ''}
              type={ugcProfile?.type ?? 'UGC_NORMAL_CREATOR'}
              usersReached={ugcProfile?.engagementMetrics.usersReached ?? ''}
            />
          </Show>
        </View>
      </View>
      <Show when={isFeaturedCreator}>
        <FeaturedCreatorFlow
          hasHandle={!ugcProfile?.handleName}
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
