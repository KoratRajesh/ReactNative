import { View } from 'react-native';

import { ScreenFrame, TextButton, ForwardIcon } from '@components';
import { dimensions } from '@foundation';

import { InvalidPhotoCard } from './components';
import { Props } from './types';
import styles from './styles';

const InvalidPhotoScreen = ({ navigation, route }: Props) => {
  const onPressIncognito = () => {
    navigation.navigate('Incognito');
  };
  return (
    <ScreenFrame>
      <View style={styles.wrapper}>
        <View>
          <InvalidPhotoCard profilePic={route.params.profilePics[0]} />
        </View>
        <View>
          <TextButton
            colorScheme="blue"
            icon={<ForwardIcon size={dimensions[2]} />}
            label="I don’t want everyone to see me"
            size="md"
            onPress={onPressIncognito}
          />
        </View>
      </View>
    </ScreenFrame>
  );
};

export default InvalidPhotoScreen;
