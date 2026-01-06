import { useCallback, useEffect, useRef, useState } from 'react';
import { Image, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, dimensions } from '@foundation';

import {
  CenterModal,
  CenterModalRef,
  PrimaryButton,
  ScreenFrame,
  StyledText,
} from '@components';
import { ProfileProgressBar } from '../../components';

import {
  useFetchInitData,
  useInitDataMutation,
  useOnboardingStepsCompletion,
  useSendFacebookEventMutation,
  useUserDetailsMutation,
} from '@hooks';
import { useProfileProgress } from '../../hooks';
import { NameField } from './components';
import { styles } from './styles';
import type { FieldRef, FormFieldRef, GenderFields, Props } from './types';

import { OldUnderAgeDetails } from '@api/v1/auth/types';
import FastImage from '@d11/react-native-fast-image';
import { AnalyticsManager, EventEnum } from '@managers';
import { AdjustEventTokenEnum } from '@managers/AnalyticsManager';
import { KeyboardAdjustableFrame } from '@navigation/flows/PostOnboarding/screens/ChatMessages/components';
import { MetaInfoStorageKeys, primitiveStorage } from '@storage';
import { useQueryClient } from '@tanstack/react-query';
import { QueryKeyGenerator } from '@utils';
import {
  checkHasDatingApps,
  checkHasPremiumApps,
} from '@utils/checkInstalledApps';
import Toast from 'react-native-toast-message';
import { ConfirmationModal } from '../../components';
import { GenderField } from '../NameGenderForm';
const NameGenderFormScreen = ({ navigation }: Props) => {
  const { top, bottom } = useSafeAreaInsets();
  const contentWrapperStyle = { paddingTop: Math.max(top, dimensions[13]) };
  const confirmationModalRef = useRef<CenterModalRef>(null);
  const [selectedGender, setSelectedGender] = useState('');
  const genderFieldRef = useRef<FormFieldRef<'GENDER'>>(null);
  const nameFieldRef = useRef<FormFieldRef<'NAME'>>(null);

  const { mutate: facebookMutate } = useSendFacebookEventMutation({});
  const { data: userAppConfig } = useFetchInitData({
    select: (data) => data.userAppConfig,
  });
  const { mutate: initMutate } = useInitDataMutation();
  const { setSuccessStatus, getFailedKeysWithValues, storeStepStatusLocally } =
    useOnboardingStepsCompletion();
  const { isLoading, mutateAsync, isPaused } = useUserDetailsMutation({
    onSuccess: () => {
      setSuccessStatus('firstName');
      setSuccessStatus('gender');
    },
  });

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

  const increaseProgress = useProfileProgress(
    (state) => state.increaseProgress
  );

  const [nameValue, setNameValue] = useState('');
  const [genderSelected, setGenderSelected] = useState(false);

  const disabled = !nameValue?.trim() || !genderSelected;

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
  const client = useQueryClient();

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
    const name = await validateAndRetrieveValue(nameFieldRef);
    const gender = await validateAndRetrieveValue(genderFieldRef);

    if (!name || !gender) {
      return;
    }

    const underageDetails = primitiveStorage.getString(
      MetaInfoStorageKeys.UnderageDetails
    );
    const parsedDetails: OldUnderAgeDetails = JSON.parse(
      underageDetails ?? '{}'
    );
    const hasUnderageDetails =
      Object.keys(parsedDetails).length > 0
        ? parsedDetails.isOldUnderageAccount
        : false;

    increaseProgress(hasUnderageDetails ? 3 : 2);

    // Log name analytics
    AnalyticsManager.logEvent({
      eventType: EventEnum.OnboardingBasicDetails,
      eventName: 'Name saved',
      properties: {
        whether_showing_only_initials: nameFieldRef.current?.isCheckboxSelected,
      },
    });

    // Log gender analytics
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

    storeStepStatusLocally('firstName', {
      firstName: name,
      isNameHidden: nameFieldRef.current?.isCheckboxSelected,
    });
    storeStepStatusLocally('gender', {
      gender: gender as GenderFields,
    });

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { gender: storedGender, ...storedValues } =
      getFailedKeysWithValues('gender');

    mutateAsync({
      isOnboarding: true,
      firstName: name,
      isNameHidden: nameFieldRef.current?.isCheckboxSelected,
      gender: gender as GenderFields,
      onboardingStatus: hasUnderageDetails ? 'AGE' : 'GENDER',
      ...(hasUnderageDetails && {
        dob: new Date(parsedDetails.previousDataTs),
      }),
      ...storedValues,
    }).then(() => {
      client.invalidateQueries(QueryKeyGenerator.SelfUser());
    });

    navigation.navigate('AgeForm');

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
    client,
  ]);

  const isDisabled = (isLoading && !isPaused) || disabled;
  return (
    <KeyboardAdjustableFrame>
      <ScreenFrame screenName="Onboarding">
        <View style={[styles.contentWrapper, contentWrapperStyle]}>
          <ProfileProgressBar progress={2} />
          <View style={styles.metaText}>
            <StyledText variant="h2">{`What's your first name?`}</StyledText>
          </View>
          <View style={styles.form}>
            <View style={styles.name}>
              <NameField
                ref={nameFieldRef}
                onChange={(val) => {
                  setNameValue(val);
                }}
              />
            </View>
          </View>
          <View style={styles.metaText}>
            <StyledText variant="h2">What’s your gender?</StyledText>
          </View>
          <View style={styles.form}>
            <View style={styles.gender}>
              <GenderField
                ref={genderFieldRef}
                onChangeGender={() => {
                  setGenderSelected(true);
                }}
              />
            </View>
          </View>
          <View
            style={{
              flexDirection: 'row',
              alignSelf: 'center',
              gap: 8,
              borderRadius: 12,
              flexWrap: 'wrap',
            }}
          >
            <Image
              source={require('@images/Onboarding/hide-icon.webp')}
              style={{
                height: 16,
                width: 16,
                tintColor: colors.typography.typoSecondary,
              }}
            />
            <StyledText
              variant="b2-m"
              style={{
                color: colors.typography.typoSecondary,
                flex: 1,
                flexShrink: 1,
              }}
            >
              Not visible on your profile. We will use your gender only to show
              you potential matches
            </StyledText>
          </View>
          {!isDisabled && (
            <View
              style={{
                flexDirection: 'row',
                alignSelf: 'center',
                gap: 8,
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                backgroundColor: colors.common.white,
                borderRadius: 12,
                padding: 12,
                paddingBottom: 0,
                flexWrap: 'wrap',
              }}
            >
              <View style={{ flex: 1, paddingBottom: bottom + dimensions[4] }}>
                <PrimaryButton
                  isDisabled={isDisabled}
                  isLoading={!isPaused && isLoading}
                  label="Continue"
                  onPress={onProceed}
                />
              </View>
            </View>
          )}
          {/* <View style={styles.buttonContainer}>
            <TopNavIconButton
              withBackground
              colorScheme="blue"
              isDisabled={isDisabled}
              isLoading={!isPaused && isLoading}
              size="xl"
              icon={
                <ArrowIcon
                  size={dimensions[5]}
                  color={
                    isDisabled
                      ? colors.divider.dividerBlueDiv
                      : colors.common.white
                  }
                />
              }
              onPress={onProceed}
            />
          </View> */}
        </View>
        <CenterModal ref={confirmationModalRef}>
          <ConfirmationModal
            highlightWords={[selectedGender]}
            subtitle="Make sure this is your correct gender as you can't change this later."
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
    </KeyboardAdjustableFrame>
  );
};

export default NameGenderFormScreen;
