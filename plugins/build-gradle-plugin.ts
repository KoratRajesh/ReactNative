import type { ConfigPlugin } from '@expo/config-plugins';
import { withProjectBuildGradle } from '@expo/config-plugins';

const buildGradlePlugin: ConfigPlugin = (config) => {
  return withProjectBuildGradle(config, (c) => {
    // https://dash.applovin.com/documentation/mediation/react-native/getting-started/integration#android-instructions
    if (
      c.modResults.contents.includes(
        `project.ext {
          excludeAppGlideModule = true
      }`
      )
    ) {
      return c;
    }
    c.modResults.contents += `project.ext {
      excludeAppGlideModule = true
  }`;
    return c;
  });
};
export default buildGradlePlugin;
