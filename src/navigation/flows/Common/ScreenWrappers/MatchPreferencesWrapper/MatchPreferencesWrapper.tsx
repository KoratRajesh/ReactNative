import { ScreenFrame, StyledText } from '@components';
import { colors, dimensions } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import { ProfileProgressBar } from '@navigation/flows/Onboarding/components';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Form } from './components';
import styles from './styles';
import { Props } from './types';

const MatchPreferencesWrapper = ({
  submitHandler,
  flow,
  hideLoading,
  flowName,
}: Props) => {
  const { top } = useSafeAreaInsets();
  const { data } = useUserDetailsQuery();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[14]) };

  return (
    <ScreenFrame screenName="Onboarding">
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.innerWrapper}>
          <View style={{ marginBottom: 12 }}>
            <ProfileProgressBar
              flowName={flowName}
              stepName="MatchPreferences"
            />
          </View>
          <View style={{ gap: dimensions[2], marginTop: 4 }}>
            <StyledText variant="h2">Who do you want to date?</StyledText>
            <StyledText
              style={{ color: colors.typography.typoSecondary }}
              variant="b2-m"
            >
              You can select multiple and change these later
            </StyledText>
          </View>
          <Form
            flow={flow}
            hideLoading={hideLoading}
            initialSelectedGenders={
              data &&
              data.firstName &&
              data.firstName.length > 0 &&
              data.matchWithGenders
                ? data.matchWithGenders
                : []
            }
            onSubmit={submitHandler}
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default MatchPreferencesWrapper;
