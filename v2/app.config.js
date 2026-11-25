module.exports = ({ config }) => {
  const isBudget = process.env.APP_VARIANT === 'budget'

  return {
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
}
