import { uploadImageToCloudinary } from '@api';
import {
  BackIcon,
  BaseButton,
  IconButton,
  ScreenFrame,
  StyledText,
} from '@components';
import { colors, dimensions } from '@foundation';
import { useVerificationPoseMutation, useVerificationPoseQuery } from '@hooks';
import { FlatList, View } from 'react-native';
import FastImage from 'react-native-fast-image';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import styles from './styles';
import { Props } from './types';

const PhotoConfirmationScreen = ({ navigation, route }: Props) => {
  const navigateToPreviousScreen = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    }
  };

  const { mutateAsync, isLoading } = useVerificationPoseMutation({});

  const { data } = useVerificationPoseQuery({});
  const { photoPath } = route.params;
  const { bottom, top } = useSafeAreaInsets();
  const wrapperStyle = {
    paddingBottom: Math.max(dimensions[10], bottom),
    paddingTop: Math.max(top, dimensions[8]),
  };

  const instructions = [
    'Show your face clearly',
    'Match the pose perfectly',
    'No sunglasses, caps, and masks',
    'Ensure your face matches one of the photos on your profile',
  ];

  const renderBulletList = ({ item }) => {
    return (
      <StyledText
        style={styles.bulletItem}
        variant="b2-m"
      >{`\u2022 ${item}`}</StyledText>
    );
  };

  const onSubmit = async () => {
    const url = await uploadImageToCloudinary({
      base64: '',
      filePath: photoPath,
      type: 'USER_PIC',
    });
    mutateAsync({
      url: url,
    });
  };

  return (
    <ScreenFrame>
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.header}>
          <IconButton
            colorScheme="white"
            icon={<BackIcon color={colors.blueTypo} size={dimensions[4]} />}
            size="md"
            onPress={navigateToPreviousScreen}
          />
        </View>

        <FastImage
          resizeMode="contain"
          source={require('@images/profile-verification-screen/confirm-image-tooltip.webp')}
          style={{
            width: '80%',
            height: 60,
          }}
        />
        <StyledText
          style={{
            textAlign: 'center',
          }}
        >
          Make sure your pose is as similar as possible to the original photo
        </StyledText>
        <View
          style={{
            flexDirection: 'row',
            gap: dimensions[4],
            paddingHorizontal: 20,
          }}
        >
          <FastImage
            source={{
              uri: data ?? '',
            }}
            style={{
              width: '50%',
              aspectRatio: 0.75,
              borderRadius: 12,
            }}
          />
          <FastImage
            source={{
              uri: photoPath,
            }}
            style={{
              width: '50%',
              aspectRatio: 0.75,
              borderRadius: 12,
            }}
          />
        </View>
        <View style={styles.instructionWrapper}>
          <FastImage
            resizeMode="contain"
            source={require('@assets/images/profile-verification-screen/instruction-note.webp')}
            style={styles.instructionImage}
          />
          <View>
            <StyledText variant="h4">
              Successful verification checklist
            </StyledText>
            <FlatList data={instructions} renderItem={renderBulletList} />
          </View>
        </View>
        <View
          style={{
            width: '100%',
            // position: 'absolute',
            // bottom: 0,
            // alignSelf: 'center',
            // marginBottom: dimensions[8],
            marginTop: dimensions[4],
          }}
        >
          <BaseButton
            isLoading={isLoading}
            label="Submit for verification"
            onPress={onSubmit}
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default PhotoConfirmationScreen;
