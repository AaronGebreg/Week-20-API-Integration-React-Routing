import { Routes, Route } from "react-router-dom";

// Page Components
import MainSections from "./Components/MainSections"; // Group your home sections here
import Iphone from "./Components/Iphone";
import SingleAppleProduct from "./Components/SingleAppleProduct";
// import Four04 from "./Components/Four04"; // Optional 404 page

const AppRoutes = () => {
  return (
    <Routes>
      {/* Home Path */}
      <Route path="/" element={<MainSections />} />

      {/* iPhone List Path */}
      <Route path="/iphone" element={<Iphone />} />

      {/* Single Product Path */}
      <Route path="/iphone/:pid" element={<SingleAppleProduct />} />

      {/* 404 Path */}
      {/* <Route path="*" element={<Four04 />} /> */}
    </Routes>
  );
};

export default AppRoutes;
