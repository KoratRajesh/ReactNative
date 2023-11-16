import { View } from 'react-native';

import { ScreenFrame, TextButton, ForwardIcon } from '@components';
import { dimensions } from '@foundation';

import styles from './styles';
import { IncognitoCard } from './components';

const IncognitoScreen = () => {
  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <View>
          <IncognitoCard />
        </View>
        <View>
          <TextButton
            icon={<ForwardIcon size={dimensions[2]} />}
            label="I don’t want everyone to see me"
            size="md"
            onPress={() => {
              console.log('View now');
            }}
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default IncognitoScreen;
