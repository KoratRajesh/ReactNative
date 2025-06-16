import { ScreenFrame } from '@components';
import { View } from 'react-native';
import { Form } from './components';
import styles from './styles';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { dimensions } from '@foundation';
import { Props } from './types';

const MemevibeWrapper = ({
  navigateToLanguageScreen,
  flow,
  hideLoading,
}: Props) => {
  const { top } = useSafeAreaInsets();
  const wrapperStyle = { paddingTop: Math.max(top, dimensions[14]) };

  return (
    <ScreenFrame screenName="Onboarding">
      <View style={[styles.wrapper, wrapperStyle]}>
        <Form
          flow={flow}
          hideLoading={hideLoading}
          onSubmit={navigateToLanguageScreen}
        />
      </View>
    </ScreenFrame>
  );
};

export default MemevibeWrapper;
