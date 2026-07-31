module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ["babel-preset-expo", { jsxImportSource: "nativewind" }],
      "nativewind/babel",
    ],
    // No plugins array needed: babel-preset-expo auto-configures the
    // react-native-worklets/plugin (used by Reanimated v4) as of SDK 54.
    // Adding "react-native-reanimated/plugin" manually here causes a
    // duplicate-plugin warning and can lead to worklet build errors.
  };
};
