import { BrowserRouter, Routes, Route } from "react-router-dom";

import DashboardLayout from "./layouts/DashboardLayout";

import Dashboard from "./pages/Dashboard";
import VoiceBridge from "./pages/VoiceBridge";
import Worksheets from "./pages/Worksheets";
import MaterialsLibrary from "./pages/MaterialsLibrary";
import Lessons from "./pages/Lessons";
import TranslationHistory from "./pages/TranslationHistory";
import Students from "./pages/Students";
import Flashcards from "./pages/Flashcards";
import Reports from "./pages/Reports";
import Translation from "./pages/Translation";
import Settings from "./pages/Settings";





function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<DashboardLayout />}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/history" element={<TranslationHistory />} />

          <Route path="/translate" element={<Translation />} />

          <Route path="/voice" element={<VoiceBridge />} />

          <Route path="/worksheets" element={<Worksheets />} />

          <Route path="/lessons" element={<Lessons />} />

          <Route path="/flashcards" element={<Flashcards />} />

          <Route path="/library" element={<MaterialsLibrary />} />

          <Route path="/materials" element={<MaterialsLibrary />} />

         <Route path="/students" element={<Students />} />
         <Route path="/reports" element={<Reports />} />
         <Route path="/settings" element={<Settings />} />

          
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;