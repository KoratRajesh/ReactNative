import { ComponentMeta, ComponentStory } from '@storybook/react';
import { Text } from 'react-native';

import { ParticleBackground } from './ParticleBackground';

type ParticleBackgroundType = typeof ParticleBackground;

const PARTICLE_URL =
  'https://res.cloudinary.com/schmooze/image/upload/c_scale,w_39/v1663350425/react-native-app/global/bubble.webp';

export default {
  title: 'components/Containers',
  component: ParticleBackground,
} as ComponentMeta<ParticleBackgroundType>;

export const ParticleBox: ComponentStory<ParticleBackgroundType> = ({
  children,
  ...args
}) => (
  <ParticleBackground {...args}>
    <Text style={{ zIndex: 1 }}>{children}</Text>
  </ParticleBackground>
);

ParticleBox.storyName = 'Particle Background Container';

ParticleBox.args = {
  children: `
    Place anything inside this. If any control is changed,
    please refresh the page to view changes.
  `,
  hasHorizontalMotion: false,
  height: 200,
  minParticleSize: 10,
  maxParticleSize: 45,
  particleCount: 20,
  particleImageSource: { uri: PARTICLE_URL },
  style: {
    backgroundColor: '#EBFFAF',
    padding: 20,
  },
  width: 500,
};
