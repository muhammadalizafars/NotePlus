const { withAppBuildGradle } = require('@expo/config-plugins');

const CMAKE_ARG_SNIPPET = `
        externalNativeBuild {
            cmake {
                arguments "-DCMAKE_OBJECT_PATH_MAX=230"
            }
        }`;

const STAGING_DIR_SNIPPET = `
    externalNativeBuild {
        cmake {
            buildStagingDirectory file("\${System.getProperty('user.home')}/.cxx-np")
        }
    }`;

function withShortCmakeObjectPath(config) {
  return withAppBuildGradle(config, (cfg) => {
    if (cfg.modResults.language !== 'groovy') {
      return cfg;
    }
    let contents = cfg.modResults.contents;

    if (!contents.includes('CMAKE_OBJECT_PATH_MAX')) {
      const defaultConfigRe = /defaultConfig\s*\{/;
      if (defaultConfigRe.test(contents)) {
        contents = contents.replace(
          defaultConfigRe,
          (match) => `${match}${CMAKE_ARG_SNIPPET}`,
        );
      }
    }

    if (!contents.includes('buildStagingDirectory')) {
      const androidBlockRe = /\nandroid\s*\{/;
      if (androidBlockRe.test(contents)) {
        contents = contents.replace(
          androidBlockRe,
          (match) => `${match}${STAGING_DIR_SNIPPET}`,
        );
      }
    }

    cfg.modResults.contents = contents;
    return cfg;
  });
}

module.exports = withShortCmakeObjectPath;
