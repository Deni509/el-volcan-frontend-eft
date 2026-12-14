module.exports = function(config) {
  config.set({
    frameworks: ['jasmine'],
    files: [
      {pattern: 'public/assets/**/*', included: false, served: true, watched: false},
      {pattern: 'public/recorrido-el-volcan.webm', included: false, served: true, watched: false},
      'tests/*.spec.js',
    ],
    proxies: {
      '/assets/': '/base/public/assets/',
      '/recorrido-el-volcan.webm': '/base/public/recorrido-el-volcan.webm',
    },
    preprocessors: {'tests/*.spec.js': ['webpack']},
    webpack: {
      mode: 'development',
      resolve: {extensions: ['.js', '.jsx']},
      devtool: 'inline-source-map',
      module: {rules: [{
        test: /\.jsx?$/,
        exclude: /node_modules/,
        use: {loader: 'babel-loader', options: {
          presets: ['@babel/preset-env', '@babel/preset-react'],
          plugins: [['babel-plugin-istanbul', {include: ['src/logic.js', 'src/ProductCard.jsx', 'src/Checkout.jsx', 'src/StoreInformation.jsx']}]],
        }},
      }]},
    },
    reporters: ['progress', 'coverage'],
    coverageReporter: {dir: 'coverage', reporters: [{type:'html'},{type:'text-summary'},{type:'lcovonly'}]},
    browsers: ['ChromeHeadless'],
    singleRun: true,
    client: {clearContext: false},
  });
};
