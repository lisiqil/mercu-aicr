import { FC, Suspense } from "react";
import { BrowserRouter, Route, Routes } from "react-router-dom";

import PlayForm from "../play-form";
import TestComponent from "../Test";

const ROUTES = [
  {
    path: "/play-form",
    element: <PlayForm />,
  },
  {
    path: "/test",
    element: <TestComponent />,
  },
];

const Router: FC<Record<string, any>> = function () {
  return (
    <>
      <BrowserRouter>
        <Suspense>
          <Routes>
            {ROUTES.map(({ path, element }) => (
              <Route path={path} element={element} key={path}></Route>
            ))}
          </Routes>
        </Suspense>
      </BrowserRouter>
    </>
  );
};

export default Router;
