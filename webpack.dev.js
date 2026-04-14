const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const Dotenv = require('dotenv-webpack');
const webpackMerge = require('webpack-merge');
const baseConfig = require('agora-common-libs/presets/webpack.config.base.js');

module.exports = webpackMerge.merge(baseConfig, {
  mode: 'development',
  devtool: 'source-map',
  entry: path.resolve(__dirname, './src/main.tsx'),
  resolve: {
    fallback: {
      vm: require.resolve('vm-browserify'),
    },
    alias: {
      '@app': path.resolve(__dirname, './src'),
    },
  },
  output: {
    publicPath: '/',
    filename: 'bundle-[contenthash].js',
  },
  devServer: {
    compress: true,
    port: 3000,
    static: [{ directory: path.resolve(__dirname, 'public'), publicPath: '/' }],
  },
  plugins: [
    new Dotenv({ path: path.resolve(__dirname, '.env') }),
    new HtmlWebpackPlugin({
      filename: 'index.html',
      template: path.resolve(__dirname, './public/index.html'),
      inject: true,
    }),
  ],
});
