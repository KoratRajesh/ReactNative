import Reactotron from 'reactotron-react-native';

Reactotron.configure({ port: 3030 }) // controls connection & communication settings
  .useReactNative() // add all built-in react native plugins
  .connect(); // let's connect!
