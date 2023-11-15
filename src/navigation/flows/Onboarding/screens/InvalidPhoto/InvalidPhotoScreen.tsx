import { View } from 'react-native';

import { ScreenFrame, TextButton, ForwardIcon } from '@components';
import { dimensions } from '@foundation';

import styles from './styles';
import { InvalidPhotoCard } from './components';

const InvalidPhotoScreen = () => {
  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <View>
          <InvalidPhotoCard />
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

export default InvalidPhotoScreen;
