import { Keyboard, Pressable, View } from 'react-native';
import { useRef, useState } from 'react';
import { colors, dimensions, gradients } from '@foundation';
import {
  BottomSheet,
  BottomSheetRef,
  IconButton,
  InfoIcon,
  PlusIcon,
  ScreenFrame,
  StyledText,
} from '@components';

import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Footer, Header, ProofInfoSheet } from './components';
import { Props } from './types';
import {
  AgeData,
  AgeInput,
} from '@navigation/flows/Onboarding/screens/AgeForm/components';
import { AgeRefProps } from '@navigation/flows/Onboarding/screens/AgeForm/types';
import { useFetchInitData } from '@hooks';
// import { TransformedData } from '@navigation/flows/Common/ScreenWrappers/PhotoUploadWrapper/types';
import styles from './styles';
import { getProfilePicFromGallery, Logger } from '@utils';

const SchmoozeSupportScreen = ({ navigation }: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[12]) };
  const proofGuideSheetRef = useRef<BottomSheetRef>(null);

  const [ageData, setAgeData] = useState<AgeData>({
    day: '',
    month: '',
    year: '',
  });
  const ageRef = useRef<AgeRefProps>(null);
  const handleInvalid = () => {
    ageRef.current?.setIsValid(true);
  };

  const { data: config } = useFetchInitData();
  // const [selectedPhoto, setSelectedPhoto] = useState<TransformedData>();

  const onBack = () => {
    navigation.goBack();
  };

  //TicketStatus
  const onTapInfoIcon = () => {
    Keyboard.dismiss();
    setTimeout(() => {
      proofGuideSheetRef.current?.present();
    }, 100);
  };

  const onPressAddDocButton = async () => {
    try {
      const profilePic = await getProfilePicFromGallery();
      if (!profilePic) return;
      console.log(profilePic);
    } catch (e) {
      Logger.error({
        error: new Error('Failed to obtain profile pic'),
      });
    }
  };

  return (
    <ScreenFrame shouldCloseKeyboard colors={gradients.primaryBlue}>
      <View style={wrapperStyle}>
        <Header onBack={onBack} />
      </View>
      <View style={styles.wrapper}>
        <View style={{ gap: 16 }}>
          <StyledText variant="h4">My correct date of birth</StyledText>
          <AgeInput
            ref={ageRef}
            ageData={ageData}
            handleInvalidInput={handleInvalid}
            minAge={config?.minAgeAllowedOnApp ?? 13}
            setAgeData={setAgeData}
          />
        </View>
        <View style={{ gap: 16 }}>
          <View style={styles.proofDOB}>
            <StyledText variant="h4">Proof of date of birth</StyledText>
            <Pressable style={styles.infoIcon} onPress={onTapInfoIcon}>
              <InfoIcon color={colors.primary.yaleBlue} size={dimensions[4]} />
            </Pressable>
          </View>
          <Pressable style={styles.addDocWrapper} onPress={onPressAddDocButton}>
            <StyledText>Front view</StyledText>
            <IconButton
              size="lg"
              icon={
                <PlusIcon color={colors.common.white} size={dimensions[4]} />
              }
              onPress={onPressAddDocButton}
            />
          </Pressable>
        </View>
      </View>
      <View style={styles.extraInfo}>
        <View>
          <InfoIcon color={colors.typography.onyx} size={12} />
        </View>
        <View>
          <StyledText variant="c1-m">
            If you are unwilling to share the above, you are under 18 as per DoB
            added and cannot use Schmooze.{' '}
          </StyledText>
        </View>
      </View>
      <View style={wrapperStyle}>
        <Footer isDisabled={false} onPressSend={() => {}} />
      </View>
      <BottomSheet ref={proofGuideSheetRef}>
        <ProofInfoSheet />
      </BottomSheet>
    </ScreenFrame>
  );
};

export default SchmoozeSupportScreen;
