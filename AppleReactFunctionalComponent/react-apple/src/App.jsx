import "./assets/css/bootstrap.css";
import "./assets/css/styles.css";

import Header from "./Components/Header/Header";
import Footer from "./Components/Footer";
import AppRoutes from "./index"; // Your routes file

function App() {
  return (
    <>
      <Header />
      {/* AppRoutes acts as the middle dynamic content */}
      <AppRoutes />
      <Footer />
    </>
  );
}

export default App;
