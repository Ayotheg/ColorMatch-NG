import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./App.css";
import Layout from "./Layout";
import { NavbarProvider } from "./context/NavbarContext";
import { QuizProvider } from "./context/QuizContext";
import { AuthProvider } from "./context/AuthContext";
import Welcome from "./screens/Welcome";
import Auth from "./screens/Auth";
import SavedPalettes from "./screens/SavedPalettes";
import Profile from "./screens/Profile";
import Loading from "./screens/Loading";
import Results from "./screens/Results";
import Step1Room from "./steps/Step1Room";
import Step2WhoIsIt from "./steps/Step2WhoIsIt";
import Step3ColorInMind from "./steps/Step3ColorInMind";
import Step4Matching from "./steps/Step4Matching";
import Step5PaintType from "./steps/Step5PaintType";
import Step6Concerns from "./steps/Step6Concerns";
import Exterior from "./steps/Exterior";
import NotFound from "./screens/NotFound";

function App() {
  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-[#EBE5DC] antialiased font-body flex justify-center sm:items-center sm:p-4">
      {/* Main Responsive Mobile / Tablet App Frame */}
      <div className="w-full max-w-[440px] h-full sm:max-h-[880px] sm:rounded-[38px] sm:border sm:border-white/80 bg-bg shadow-[0_24px_70px_rgba(26,20,14,0.16)] relative overflow-hidden flex flex-col mx-auto transition-all duration-300">
        <AuthProvider>
          <NavbarProvider>
            <QuizProvider>
              <BrowserRouter>
                <Routes>
                  <Route path="/" element={<Layout />}>
                    <Route index element={<Welcome />} />
                    <Route path="auth" element={<Auth />} />
                    <Route path="saved" element={<SavedPalettes />} />
                    <Route path="profile" element={<Profile />} />
                    <Route path="loading" element={<Loading />} />
                    <Route path="results" element={<Results />} />
                    <Route path="step1-room" element={<Step1Room />} />
                    <Route path="step2-who-is-it" element={<Step2WhoIsIt />} />
                    <Route path="step3-color-in-mind" element={<Step3ColorInMind />} />
                    <Route path="step4-matching" element={<Step4Matching />} />
                    <Route path="step5-paint-type" element={<Step5PaintType />} />
                    <Route path="step6-concerns" element={<Step6Concerns />} />
                    <Route path="exterior" element={<Exterior />} />
                    <Route path="*" element={<NotFound />} />
                  </Route>
                </Routes>
              </BrowserRouter>
            </QuizProvider>
          </NavbarProvider>
        </AuthProvider>
      </div>
    </div>
  );
}

export default App;
