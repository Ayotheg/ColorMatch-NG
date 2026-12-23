import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import "./App.css";
import Layout from "./Layout";
import { NavbarProvider } from "./context/NavbarContext";
import { QuizProvider } from "./context/QuizContext";
import { AuthProvider } from "./context/AuthContext";
import Auth from "./screens/Auth";
import Landing from "./screens/Landing";
import RoomChat from "./screens/RoomChat";
import Catalog from "./screens/Catalog";
import SavedPalettes from "./screens/SavedPalettes";
import Profile from "./screens/Profile";
import Loading from "./screens/Loading";
import Results from "./screens/Results";
import Step1Room from "./steps/Step1Room";
import Step2PaintType from "./steps/Step2PaintType";
import Step3WhoIsIt from "./steps/Step3WhoIsIt";
import Step4ColorInMind from "./steps/Step4ColorInMind";
import Step5Matching from "./steps/Step5Matching";
import Step6Concerns from "./steps/Step6Concerns";
import Exterior from "./steps/Exterior";
import NotFound from "./screens/NotFound";
import { Privacy, Terms } from "./screens/Legal";
import DirectMix from "./screens/DirectMix";
import StartHub from "./screens/StartHub";

function App() {
  return (
    <div className="h-[100dvh] w-full overflow-hidden bg-bg antialiased font-body flex flex-col">
      <AuthProvider>
        <NavbarProvider>
          <QuizProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<Layout />}>
                  <Route index element={<Landing />} />
                  <Route path="auth" element={<Auth />} />
                  <Route path="start" element={<StartHub />} />
                  <Route path="chat" element={<RoomChat />} />
                  <Route path="catalog" element={<Catalog />} />
                  <Route path="mix" element={<DirectMix />} />
                  <Route path="saved" element={<SavedPalettes />} />
                  <Route path="profile" element={<Profile />} />
                  <Route path="privacy" element={<Privacy />} />
                  <Route path="terms" element={<Terms />} />
                  <Route path="loading" element={<Loading />} />
                  <Route path="results" element={<Results />} />
                  <Route path="step1-room" element={<Step1Room />} />
                  <Route path="step2-paint-type" element={<Step2PaintType />} />
                  <Route path="step3-who-is-it" element={<Step3WhoIsIt />} />
                  <Route path="step4-color-in-mind" element={<Step4ColorInMind />} />
                  <Route path="step5-matching" element={<Step5Matching />} />
                  <Route path="step6-concerns" element={<Step6Concerns />} />
                  <Route path="exterior" element={<Exterior />} />
                  {/* Backwards-compatible redirects for previous step URLs */}
                  <Route path="step5-paint-type" element={<Navigate to="/step2-paint-type" replace />} />
                  <Route path="step2-who-is-it" element={<Navigate to="/step3-who-is-it" replace />} />
                  <Route path="step3-color-in-mind" element={<Navigate to="/step4-color-in-mind" replace />} />
                  <Route path="step4-matching" element={<Navigate to="/step5-matching" replace />} />
                  <Route path="*" element={<NotFound />} />
                </Route>
              </Routes>
            </BrowserRouter>
          </QuizProvider>
        </NavbarProvider>
      </AuthProvider>
    </div>
  );
}

export default App;
