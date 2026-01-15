import postcssFlexbugsFixes from 'postcss-flexbugs-fixes';
import postcssPresetEnv from 'postcss-preset-env';
// 注意：Tailwind CSS v4 通过 @tailwindcss/vite 插件处理，不需要在这里配置
// 如果使用 @tailwindcss/vite，则不需要 @tailwindcss/postcss

export default {
  plugins: [
    // tailwindcss() - 已移除，使用 @tailwindcss/vite 插件代替
    postcssFlexbugsFixes(),
    postcssPresetEnv({
      autoprefixer: {
        flexbox: 'no-2009',
      },
      stage: 3,
      features: {
        'custom-properties': false,
      },
    }),
  ],
};
