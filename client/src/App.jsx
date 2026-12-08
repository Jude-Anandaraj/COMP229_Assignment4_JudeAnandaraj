import { lazy } from "react";
import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";
import About from "./pages/About.jsx";
import Contact from "./pages/Contact.jsx";
import Education from "./pages/Education.jsx";
import Home from "./pages/Home.jsx";
import Projects from "./pages/Projects.jsx";
import Services from "./pages/Services.jsx";

// Performance: the sign in, sign up and messages pages are only used by people
// who log in, so they are loaded only when someone opens them (React lazy).
// Vite puts each one in its own small JavaScript file.
// At first every page was lazy, but the Lighthouse test after the deploy showed
// that the main pages got slower and the footer jumped (layout shift), because
// the browser had to download a second file before it could show the page.
// So the pages that visitors see are in the main file again.
// The <Suspense> that shows "Loading page..." while a page downloads is in Layout.jsx.
const Messages = lazy(() => import("./pages/Messages.jsx"));
const Signin = lazy(() => import("./pages/Signin.jsx"));
const Signup = lazy(() => import("./pages/Signup.jsx"));

/*
 * The router is the only place that decides which page is on screen.
 * Layout draws the logo, the navigation, and the footer around every page.
 */
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/education" element={<Education />} />
          <Route path="/services" element={<Services />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/signin" element={<Signin />} />
          <Route path="/signup" element={<Signup />} />
          <Route
            path="/messages"
            element={
              <ProtectedRoute>
                <Messages />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}