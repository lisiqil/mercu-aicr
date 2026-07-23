require("dotenv").config();

const path = require("path");
const paths = require("react-scripts/config/paths");
const { override, overrideDevServer } = require("customize-cra");
const TerserPlugin = require("terser-webpack-plugin");
const MonacoWebpackPlugin = require("monaco-editor-webpack-plugin");

const IS_DEVELOPMENT = process.env.NODE_ENV === "development";
paths.appBuild = path.join(path.dirname(paths.appBuild), "dist");

module.exports = {
  webpack: override((config) => {
    // override
    config.resolve.alias["@"] = path.resolve(__dirname, "src");

    config.module.rules[1].oneOf.splice(2, 0, {
      test: /\.less$/i,
      exclude: /\.module\.(less)$/,
      use: [
        { loader: "style-loader" },
        { loader: "css-loader" },
        {
          loader: "less-loader",
          options: {
            lessOptions: {
              javascriptEnabled: true,
            },
          },
        },
      ],
    });

    // 用于 @monaco-editor/react 加载本地的 monaco
    config.plugins.push(new MonacoWebpackPlugin({ languages: ["json"] }));

    // development 会导致 devServer 挂起
    if (!IS_DEVELOPMENT) {
      config.optimization.splitChunks = {
        chunks: "all",
        cacheGroups: {
          libs: {
            name: "chunk-libs",
            test: /[\\/]node_modules[\\/]/,
            priority: 10,
          },
          antd: {
            name: "chunk-antd",
            test: /[\\/]node_modules[\\/]_?antd(.*)/,
            priority: 20,
          },
          monaco: {
            name: "chunk-monaco",
            test: /[\\/]node_modules[\\/]_?monaco(.*)/,
            priority: 30,
          },
          react: {
            name: "chunk-react",
            test: /[\\/]node_modules[\\/]_?react(.*)/,
            priority: 40,
          },
        },
      };

      // 添加 TerserPlugin 配置，去除 console 和 debugger
      config.optimization.minimizer = [
        new TerserPlugin({
          terserOptions: {
            compress: {
              drop_console: false,
              drop_debugger: true,
            },
          },
        }),
      ];
    }

    return config;
  }),

  devServer: overrideDevServer((config) => {
    config.proxy = {
      "/local_proxy_admin": {
        target: process.env.ADMIN_HOST,
        changeOrigin: true,
        secure: false,
        headers: {
          "x-token": process.env.X_TOKEN || "",
        },
        pathRewrite: {
          "^/local_proxy_admin": "",
        },
      },
      "/local_proxy_config": {
        target: process.env.CONFIG_HOST,
        changeOrigin: true,
        secure: false,
        headers: {
          "x-token": process.env.X_TOKEN || "",
        },
        pathRewrite: {
          "^/local_proxy_config": "",
        },
      },
    };
    return config;
  }),
};
