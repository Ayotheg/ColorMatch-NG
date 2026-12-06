import { BrowserRouter, Routes, Route } from "react-router-dom";
import "./App.css";
import Layout from "./Layout";
import { NavbarProvider } from "./context/NavbarContext";
import { QuizProvider } from "./context/QuizContext";
import { AuthProvider } from "./context/AuthContext";
import Auth from "./screens/Auth";
import RoomChat from "./screens/RoomChat";
import Catalog from "./screens/Catalog";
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
    <div className="h-[100dvh] w-full overflow-hidden bg-bg antialiased font-body flex flex-col">
      <AuthProvider>
        <NavbarProvider>
          <QuizProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/" element={<Layout />}>
                  <Route index element={<Auth />} />
                  <Route path="auth" element={<Auth />} />
                  <Route path="chat" element={<RoomChat />} />
                  <Route path="catalog" element={<Catalog />} />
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
  );
}

export default App;
