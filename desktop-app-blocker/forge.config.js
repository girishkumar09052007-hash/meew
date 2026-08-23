const { FusesPlugin } = require('@electron/fuses');
const { FuseV1Options, FuseVersion } = require('@electron/fuses');

module.exports = {
  packagerConfig: {
    asar: true,
    icon: './assets/icons/icon',
    executableName: 'desktop-app-blocker',
    appBundleId: 'com.socialdetox.desktopappblocker',
    appCategoryType: 'public.app-category.productivity',
    win32metadata: {
      CompanyName: 'Social Detox',
      FileDescription: 'Desktop App Blocker',
      ProductName: 'Desktop App Blocker',
      InternalName: 'desktop-app-blocker'
    }
  },
  rebuildConfig: {},
  makers: [
    {
      name: '@electron-forge/maker-squirrel',
      config: {
        name: 'desktop_app_blocker',
        authors: 'Social Detox',
        description: 'Desktop application blocker with angry cat overlay',
        iconUrl: 'https://example.com/icon.ico',
        setupIcon: './assets/icons/icon.ico',
        loadingGif: './assets/icons/loading.gif'
      }
    },
    {
      name: '@electron-forge/maker-zip',
      platforms: ['darwin', 'linux', 'win32']
    }
  ],
  plugins: [
    {
      name: '@electron-forge/plugin-auto-unpack-natives',
      config: {}
    },
    {
      name: '@electron-forge/plugin-fuses',
      config: {
        version: FuseVersion.V1,
        [FuseV1Options.RunAsNode]: false,
        [FuseV1Options.EnableCookieEncryption]: true,
        [FuseV1Options.EnableNodeOptionsEnvironmentVariable]: false,
        [FuseV1Options.EnableNodeCliInspectArguments]: false,
        [FuseV1Options.EnableEmbeddedAsarIntegrityValidation]: true,
        [FuseV1Options.OnlyLoadAppFromAsar]: true
      }
    }
  ]
};
