import "./App.css";
import Sidebar from "./components/sidebar/Sidebar";
import Home from "./components/home/Home";
import About from "./components/about/About";
import Services from "./components/services/Services";
import Resume from "./components/resume/Resume";
import Testimonials from "./components/testimonials/Testimonials";
import Blog from "./components/blog/Blog";
import Contact from "./components/contact/Contact";
import HeaderSocials from "./components/home/HeaderSocials";
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Login from "./components/login/login";
import Navbar from "./components/navbar/navbar";
import ProtectedRoute from "./components/protectedRoute/protectedRoute";
import DashboardHome from "./components/dashboard/dashboardHome/DashboardHome";
import PostsList from "./components/dashboard/post/DashboardPost";
import Setting from "./components/dashboard/setting/Setting";
import SubSettingList from "./components/dashboard/setting/subSetting/SubSetting";
import { SystemSettingsProvider } from "./context/systemSetting.context";
import BlogProfile from "./components/blog/blogProfile/blogProfile";


const MainContent = () => (
  <main className="main">
    <Sidebar />
    <HeaderSocials />
    <Home />
    <About />
    <Services />
    <Resume />
    <Testimonials />
    <Blog />
    <Contact />
  </main>
);

const App = () => {

  return (
    <Router>
      <SystemSettingsProvider>
      <Navbar/>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path={"/"} element={<MainContent />} />
        <Route path={"/blog/:id"} element={<BlogProfile />} />
        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <DashboardHome />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/post"
          element={
            <ProtectedRoute>
              <PostsList />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/system-setting"
          element={
            <ProtectedRoute>
              <Setting />
            </ProtectedRoute>
          }
        />
        <Route
          path="/dashboard/system-setting/:id"
          element={
            <ProtectedRoute>
              <SubSettingList />
            </ProtectedRoute>
          }
        />
      </Routes>
      </SystemSettingsProvider>
    </Router>
  );
};



export default App;
