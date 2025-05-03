import { NativeModules } from 'react-native';
import Reactotron, {
  networking,
  trackGlobalErrors,
} from 'reactotron-react-native';

// Extend Console interface to include tron
declare global {
  interface Console {
    tron: typeof Reactotron;
  }
}

// Get hostname safely
const getHostname = () => {
  try {
    const scriptURL = NativeModules.SourceCode.scriptURL;
    if (scriptURL) {
      return scriptURL.split('://')[1].split(':')[0];
    }
  } catch (e) {
    console.warn('Could not get scriptURL:', e);
  }
  // Fallback to localhost if scriptURL is not available
  return 'localhost';
};

// Configure Reactotron
const reactotron = Reactotron.configure({
  host: getHostname(),
  name: 'Schmooze',
  port: 9090, // Default Reactotron port
})
  .use(trackGlobalErrors({}))
  .use(networking())
  .useReactNative();

// Connect to Reactotron
reactotron.connect();

// Add a console.tron for easier debugging
console.tron = reactotron;

// Export Reactotron for use in other files
export default reactotron;
