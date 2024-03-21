import { View } from 'react-native';
import InfoTip from '../InfoTip';
import { BaseButton } from '@components';
import { Props } from './types';

const InfoFooter = ({ onPress, text }: Props) => {
  return (
    <View style={{ gap: 24 }}>
      <InfoTip text={text} />
      <BaseButton label="Ok, got it" onPress={onPress} />
    </View>
  );
};

export default InfoFooter;
