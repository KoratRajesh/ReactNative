import { ScreenFrame, StyledText, WavyBottomSheetHost } from '@components';
import { colors, dimensions } from '@foundation';
import { useUserDetailsQuery } from '@hooks';
import { ProfileProgressBar } from '@navigation/flows/Onboarding/components';
import { View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Props } from './types';
import styles from './styles';
import { Form } from './components';

const MatchPreferencesWrapper = ({ submitHandler, flow }: Props) => {
  const { top } = useSafeAreaInsets();
  const { data } = useUserDetailsQuery();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[14]) };

  return (
    <ScreenFrame screenName="Onboarding">
      <View style={[styles.wrapper, wrapperStyle]}>
        <View style={styles.innerWrapper}>
          <View style={{ marginBottom: 12 }}>
            <ProfileProgressBar progress={8} />
          </View>
          <View style={{ gap: dimensions[2] }}>
            <StyledText variant="h3">💃🏼 Who would you like to date?</StyledText>
            <StyledText
              style={{ color: colors._newColors.typography.onyx }}
              variant="b2-m"
            >
              You can select multiple and change these later
            </StyledText>
          </View>
          <Form
            flow={flow}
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
        <WavyBottomSheetHost />
      </View>
    </ScreenFrame>
  );
};

export default MatchPreferencesWrapper;
