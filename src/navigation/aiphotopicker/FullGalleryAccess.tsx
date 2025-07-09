import {
  BackWithShaftIcon,
  OutlinedText,
  StyledText,
  TopNavIconButton,
} from '@components';
import { colors, dimensions } from '@foundation';
import { ProgressRing } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileOverview/components';
import { useNavigation } from '@react-navigation/native';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

const FullGalleryAccess = () => {
  const navigation = useNavigation();
  const { top } = useSafeAreaInsets();
  const handleBackPress = () => {
    navigation.goBack();
  };
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: colors.background.arcticBlue,
        paddingTop: top,
        borderWidth: 1,
      }}
    >
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginLeft: dimensions[2],
          }}
        >
          <TopNavIconButton
            icon={<BackWithShaftIcon size={dimensions[4]} />}
            onPress={handleBackPress}
          />
          <OutlinedText variant="h1">Select photo</OutlinedText>
        </View>
        <View
          style={{
            width: dimensions[17],
            height: dimensions[17],
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <ProgressRing
            completePercent={33}
            style={{
              width: dimensions[8],
              height: dimensions[8],
              position: 'absolute',
              transform: [{ rotate: '260deg' }],
            }}
          />
          <StyledText
            variant="b2-m"
            style={{
              textAlign: 'center',
              color: colors.primary.yaleBlue,
            }}
          >
            2/3
          </StyledText>
        </View>
      </View>
    </View>
  );
};

export default FullGalleryAccess;
