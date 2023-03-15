import { Image } from 'react-native';

import LabelValue from '../LabelValue';

import styles from './styles';

import { Props } from './types';

const WorkField = ({ name }: Props) => {
  return (
    <LabelValue
      label="Works at"
      value={name}
      icon={
        <Image
          source={require('@images/match-profile-screen/briefcase.webp')}
          style={styles.image}
        />
      }
    />
  );
};

export default WorkField;
