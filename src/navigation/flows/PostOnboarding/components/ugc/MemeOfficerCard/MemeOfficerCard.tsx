import { Pressable, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useNavigation } from '@react-navigation/native';
import { NavigationProp } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileOverview/types';
import { styles } from './styles';
import {
  BaseButton,
  IconButton,
  PlusIcon,
  Show,
  StyledText,
  UploadIcon,
} from '@components';
import type {
  CreateHandleButtonProps,
  FeaturedCreatorFlowProps,
  Props,
  UploadMemesButtonProps,
} from './types';
import { colors, dimensions } from '@foundation';
import { AnalyticsManager, EventEnum } from '@managers';
import { CreatorInfo } from '@navigation/flows/PostOnboarding/screens/UGC/components';
import {
  useFetchInitData,
  useUploadMemesFromGallery,
  useFetchUgcProfile,
} from '@hooks';
import { BasicEmptyDataTile } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileEdit/components/BasicEmptyDataTile';
import UgcEntryCard from '../UgcEntryCard';

const MemeOfficerCard = ({
  navigateToCreateHandle,
  navigateToAddMemes,
  navigateToMemeProfile,
  flow,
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
    const maxFiles = isUploadingFirstTime ? 1 : 1;

    AnalyticsManager.logEvent({
      eventType: EventEnum.MyProfileScreen,
      eventName: 'Upload A Meme',
    });
    const images = await getMemeFromGallery({
      multiSelection: false,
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

  console.log(noUgcMemeUploaded);
  return (
    <Show
      when={!noUgcMemeUploaded}
      fallback={
        <Show
          when={flow === 'user_profile'}
          fallback={
            <BasicEmptyDataTile
              imageSource={require('@assets/images/common/memes.webp')}
              title={'Add Memes'}
              onPress={onPressCard}
            />
          }
        >
          <Pressable style={styles.container} onPress={onPressCard}>
            <UgcEntryCard isForEmpty />
          </Pressable>
        </Show>
      }
    >
      <Pressable style={styles.container} onPress={onPressCard}>
        {/* <Show when={!noUgcMemeUploaded || isFeaturedCreator}>
            <FeaturedTitle
              hasUploaded={!noUgcMemeUploaded}
              navigateToMemeProfile={navigateToMemeProfile}
              showButton={showButton}
              type={ugcProfile?.type ?? 'UGC_NORMAL_CREATOR'}
            />
          </Show> */}
        <Show
          fallback={
            <View style={styles.emptyMemeWrapper}>
              <FastImage
                resizeMode="contain"
                style={styles.badgeImage}
                source={{
                  uri: ugcProfile?.badgeUrl,
                }}
              />
              <View style={styles.addMemeCardWrpper}>
                <View style={styles.addMemeInsideWrap}>
                  <Show when={!isFeaturedCreator}>
                    <View style={styles.emptyAddMemeCard}>
                      <StyledText variant="h4">Are you a meme lord?</StyledText>
                    </View>
                  </Show>
                  <StyledText style={styles.emptyCardInfo} variant="b2-m">
                    {isFeaturedCreator
                      ? `Welcome to Schmooze’s creator program! Get started with your own exclusive creator handle :)`
                      : `Upload the funniest memes and show off your sense of humor!`}
                  </StyledText>
                </View>
                <Show when={!isFeaturedCreator}>
                  <IconButton
                    icon={<PlusIcon color={colors.common.white} />}
                    size="md"
                    onPress={onPressCard}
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
          {/* <Show when={!noUgcMemeUploaded || isFeaturedCreator}>
            <FeaturedTitle
              hasUploaded={!noUgcMemeUploaded}
              navigateToMemeProfile={navigateToMemeProfile}
              showButton={showButton}
              type={ugcProfile?.type ?? 'UGC_NORMAL_CREATOR'}
            />
          </Show> */}
          <UgcEntryCard isForEmpty={false} />
        </Show>
        <View style={styles.creatorInfoWrap}>
          <Show when={!!ugcProfile?.handleName}>
            <CreatorInfo
              handleName={ugcProfile?.handleName ?? ''}
              type={ugcProfile?.type ?? 'UGC_NORMAL_CREATOR'}
              usersReached={ugcProfile?.engagementMetrics.usersReached ?? ''}
            />
          </Show>
        </View>

        <Show when={isFeaturedCreator}>
          <FeaturedCreatorFlow
            hasHandle={!ugcProfile?.handleName}
            navigateToCreateHandle={onCreateHandle}
            onPressUpload={onPressUpload}
          />
        </Show>
      </Pressable>
    </Show>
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
    <View>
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
