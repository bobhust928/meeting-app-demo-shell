const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const Dotenv = require('dotenv-webpack');
const webpackMerge = require('webpack-merge');
const baseConfig = require('agora-common-libs/presets/webpack.config.base.js');

module.exports = webpackMerge.merge(baseConfig, {
  mode: 'production',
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
    path: path.resolve(__dirname, './build'),
    publicPath: './',
    filename: 'static/bundle-[name]-[contenthash].js',
    clean: true,
  },
  plugins: [
    new Dotenv({ path: path.resolve(__dirname, '.env') }),
    new MiniCssExtractPlugin({
      filename: 'static/[name].[contenthash].css',
    }),
    new HtmlWebpackPlugin({
      filename: 'index.html',
      template: path.resolve(__dirname, './public/index.html'),
      inject: true,
    }),
  ],
});
