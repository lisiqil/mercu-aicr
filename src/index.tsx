import "dayjs/locale/zh-cn";
import "./lib/dayjs";
import "./lib/json5";
import "./style/index.css";

import { ConfigProvider } from "antd";
import zhCN from "antd/locale/zh_CN";
import React from "react";
import ReactDOM from "react-dom/client";

import reportWebVitals from "./lib/reportWebVitals";
import Router from "./router/index";

const root = ReactDOM.createRoot(
  document.getElementById("root") as HTMLElement,
);
root.render(
  <React.StrictMode>
    <ConfigProvider locale={zhCN}>
      <Router />
    </ConfigProvider>
  </React.StrictMode>,
);

reportWebVitals();
