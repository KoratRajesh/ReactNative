import { LanguageSheet } from '@navigation/flows/PostOnboarding/screens/UserProfile/screens/UserProfileEdit/components/Fields/Languages/components';
import { StyledText } from '@components';
import { View } from 'react-native';

const LanguageField = () => {
  return (
    <View>
      <StyledText>Languages they know</StyledText>
      <LanguageSheet onPress={() => {}} isLoading={false} initialData={} />
    </View>
  );
};

export default LanguageField;
