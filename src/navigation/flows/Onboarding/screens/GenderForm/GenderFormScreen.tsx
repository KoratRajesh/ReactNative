import {
  CenterModal,
  CenterModalRef,
  PrimaryButton,
  ScreenFrame,
  StyledText,
} from '@components';
import { colors, dimensions } from '@foundation';
import {
  useFetchInitData,
  useInitDataMutation,
  useOnboardingStepsCompletion,
  useSendFacebookEventMutation,
  useUserDetailsMutation,
} from '@hooks';
import { AnalyticsManager, EventEnum } from '@managers';
import {
  checkHasDatingApps,
  checkHasPremiumApps,
} from '@utils/checkInstalledApps';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { FieldRef, FormFieldRef, GenderFields, Props } from './types';

import FastImage from '@d11/react-native-fast-image';
import { AdjustEventTokenEnum } from '@managers/AnalyticsManager';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Toast from 'react-native-toast-message';
import { ConfirmationModal, ProfileProgressBar } from '../../components';
import { useProfileProgress } from '../../hooks';
import { GenderField } from '../NameGenderForm';
import { styles } from './styles';
import { FlowName } from '@api/v1/auth/types';

const GenderFormScreen = ({ navigation }: Props) => {
  const { top, bottom } = useSafeAreaInsets();
  const confirmationModalRef = useRef<CenterModalRef>(null);
  const [selectedGender, setSelectedGender] = useState('');

  const { mutate: facebookMutate } = useSendFacebookEventMutation({});
  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[13]) };
  const buttonWrapperStyle = { paddingBottom: bottom + dimensions[4] };
  const { data: userAppConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const { mutate: initMutate } = useInitDataMutation();
  const { setSuccessStatus, getFailedKeysWithValues, storeStepStatusLocally } =
    useOnboardingStepsCompletion();
  const { isLoading, mutateAsync, isPaused } = useUserDetailsMutation({
    onSuccess: () => {
      setSuccessStatus('gender');
    },
  });

  const genderFieldRef = useRef<FormFieldRef<'GENDER'>>(null);

  const increaseProgress = useProfileProgress(
    (state) => state.increaseProgress
  );

  useEffect(() => {
    if (isPaused) {
      Toast.show({
        type: 'customToast',
        autoHide: false,
        props: {
          imageSource: require('@images/common/no-internet.webp'),
        },
        text1: 'Please check your internet connection!',
      });
    } else {
      Toast.hide();
    }
  }, [isPaused]);

  // TODO: See if this function can be generalized and moved to utils. (in case if it is declared and used multiple times)
  const validateAndRetrieveValue = async (fieldRef: FieldRef) => {
    const field = fieldRef.current;
    const isValid = field?.getIsValid();

    if (!isValid) {
      field?.setIsValid(false);
      return null;
    }
    const fieldValue = await field?.getValue();
    return fieldValue;
  };

  const [isDisabled, setIsDisabled] = useState(true);

  const onProceed = async () => {
    const gender = await validateAndRetrieveValue(genderFieldRef);
    setSelectedGender(gender ?? '');
    confirmationModalRef.current?.present();
  };

  const onPressCancel = () => {
    confirmationModalRef.current?.dismiss();
  };

  const onPressConfirm = useCallback(async () => {
    confirmationModalRef.current?.dismiss();
    const gender = await validateAndRetrieveValue(genderFieldRef);

    if (!gender) {
      return;
    }
    increaseProgress(1);
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingBasicDetails,
      eventName: 'Gender saved',
      properties: {
        gender: gender,
      },
    });
    if (gender === 'Male' || gender === 'Female') {
      AnalyticsManager.sendAppEventToAdjust(
        gender === 'Male'
          ? AdjustEventTokenEnum.MaleUser
          : AdjustEventTokenEnum.FemaleUser
      );
    }
    storeStepStatusLocally('gender', {
      gender: gender as GenderFields,
    });
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { gender: storedGender, ...storedValues } =
      getFailedKeysWithValues('gender');
    mutateAsync({
      isOnboarding: true,
      gender: gender as GenderFields,
      onboardingStatus: 'GENDER',
      ...storedValues,
    });

    navigation.navigate('AgeFormNonAd');
    if (userAppConfig && !userAppConfig.adEvents['gender_event_sent']) {
      initMutate({
        adEvents: {
          ...userAppConfig.adEvents,
          gender_event_sent: true,
        },
      });
      facebookMutate({
        eventName: `${gender}_selected`,
      });
      AnalyticsManager.registerAdsEvent(
        gender === 'Non-Binary'
          ? 'nonbinary_selected'
          : `${gender}_selected`.toLowerCase()
      );

      checkHasDatingApps().then((val) => {
        if (val && gender != 'Non-Binary') {
          if (val) {
            facebookMutate({
              eventName: `${gender}_other_dating_apps_installed`,
            });
            AnalyticsManager.registerAdsEvent(
              `${gender}_other_dating_apps_installed`
            );
          } else {
            AnalyticsManager.registerAdsEvent(
              `${gender}_other_dating_apps_not_installed`
            );
            facebookMutate({
              eventName: `${gender}_other_dating_apps_not_installed`,
            });
          }
        }
      });
      checkHasPremiumApps().then((val) => {
        if (val && gender != 'Non-Binary') {
          if (val) {
            facebookMutate({ eventName: `${gender}_premium_apps_installed` });
            AnalyticsManager.registerAdsEvent(
              `${gender}_premium_apps_installed`
            );
          } else {
            AnalyticsManager.registerAdsEvent(
              `${gender}_premium_apps_not_installed`
            );
            facebookMutate({
              eventName: `${gender}_premium_apps_not_installed`,
            });
          }
        }
      });
    }
  }, [
    facebookMutate,
    getFailedKeysWithValues,
    increaseProgress,
    initMutate,
    mutateAsync,
    navigation,
    storeStepStatusLocally,
    userAppConfig,
  ]);

  return (
    <ScreenFrame screenName="Onboarding">
      <View style={[styles.contentWrapper, contentWrapperStyle]}>
        <ProfileProgressBar flowName={FlowName.DEFAULT} stepName="GenderForm" />
        <View style={styles.metaText}>
          <StyledText variant="h3">⚧️ Select your gender</StyledText>
          <StyledText style={{ color: colors.typography.onyx }} variant="b2-m">
            Pick which best describes you, you won’t be able to change this
            later
          </StyledText>
        </View>
        <View style={styles.form}>
          <View style={styles.gender}>
            <GenderField
              ref={genderFieldRef}
              onChangeGender={() => {
                setIsDisabled(false);
              }}
            />
          </View>
        </View>

        <View
          style={{
            flexDirection: 'row',
            alignSelf: 'center',
            gap: 8,
            position: 'absolute',
            bottom: 120,
            backgroundColor: colors.primary.blueShadesBlue_10,
            borderRadius: 12,
            padding: 12,
            flexWrap: 'wrap',
          }}
        >
          <FastImage
            source={require('@images/Onboarding/hide-icon.webp')}
            style={{
              height: 16,
              width: 16,
            }}
          />
          <StyledText
            variant="b2-m"
            style={{
              color: colors.typography.onyx,
              flex: 1,
            }}
          >
            Not visible on your profile. We will use your gender only to show
            you potential matches
          </StyledText>
        </View>
        <View style={[styles.buttonWrapper, buttonWrapperStyle]}>
          <PrimaryButton
            isDisabled={isLoading || isDisabled}
            isLoading={!isPaused && isLoading}
            label="Continue"
            onPress={onProceed}
          />
        </View>
      </View>
      <CenterModal ref={confirmationModalRef}>
        <ConfirmationModal
          highlightWords={[selectedGender]}
          subtitle="Make sure this is your correct gender as you can’t change this later."
          title={`Are you ${selectedGender}?`}
          icon={
            <FastImage
              source={require('@assets/images/common/pronouns.webp')}
              style={styles.modalIconWrap}
            />
          }
          onCancel={onPressCancel}
          onConfirm={onPressConfirm}
        />
      </CenterModal>
    </ScreenFrame>
  );
};

export default GenderFormScreen;
