const { withGradleProperties } = require('expo/config-plugins')

module.exports = ({ config }) => {
  const isBudget = process.env.APP_VARIANT === 'budget'

  const nextConfig = {
    ...config,
    name: isBudget ? 'Sparrow Budget' : config.name,
    scheme: isBudget ? 'sparrow-budget' : config.scheme,
    splash: {
      ...(config.splash || {}),
      backgroundColor: isBudget ? '#FBF8F1' : config.splash?.backgroundColor,
    },
    android: {
      ...(config.android || {}),
      package: isBudget ? 'com.sparrow.budget' : 'com.sparrow.app',
      adaptiveIcon: {
        ...(config.android?.adaptiveIcon || {}),
        backgroundColor: isBudget
          ? '#FBF8F1'
          : config.android?.adaptiveIcon?.backgroundColor || '#174D36',
      },
    },
    ios: {
      ...(config.ios || {}),
      bundleIdentifier: isBudget ? 'com.sparrow.budget' : 'com.sparrow.app',
    },
    extra: {
      ...(config.extra || {}),
      standaloneBudget: isBudget,
    },
  }

  return withGradleProperties(nextConfig, (cfg) => {
    cfg.modResults = cfg.modResults.filter(
      (item) =>
        !(
          item.type === 'property' &&
          item.key === 'reactNativeArchitectures'
        )
    )
    cfg.modResults.push({
      type: 'property',
      key: 'reactNativeArchitectures',
      value: 'arm64-v8a,armeabi-v7a',
    })
    return cfg
  })
}
