import { Navigate, Route, Routes } from "react-router-dom";
import { CertLayout, Layout } from "./components/Layout";
import { AntiPatternsPage } from "./pages/AntiPatternsPage";
import { BlueprintPage } from "./pages/BlueprintPage";
import { CertificationsPage } from "./pages/CertificationsPage";
import { CertOverview } from "./pages/CertOverview";
import { CheatSheetPage } from "./pages/CheatSheetPage";
import { DomainPage } from "./pages/DomainPage";
import { FlashcardsPage } from "./pages/FlashcardsPage";
import { HomePage } from "./pages/HomePage";
import { LessonPage } from "./pages/LessonPage";
import { MockExamPage } from "./pages/MockExamPage";
import { ProgressPage } from "./pages/ProgressPage";
import { QuizPage } from "./pages/QuizPage";
import { StudyGuidePage } from "./pages/StudyGuidePage";

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<HomePage />} />
        <Route path="certifications" element={<CertificationsPage />} />
        <Route path="c/:certId" element={<CertLayout />}>
          <Route index element={<CertOverview />} />
          <Route path="blueprint" element={<BlueprintPage />} />
          <Route path="study" element={<StudyGuidePage />} />
          <Route path="study/:domainId" element={<DomainPage />} />
          <Route path="learn/:domainSlug/:lessonSlug" element={<LessonPage />} />
          <Route path="cheatsheet" element={<CheatSheetPage />} />
          <Route path="quiz" element={<QuizPage />} />
          <Route path="mock" element={<MockExamPage />} />
          <Route path="flashcards" element={<FlashcardsPage />} />
          <Route path="anti-patterns" element={<AntiPatternsPage />} />
          <Route path="progress" element={<ProgressPage />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
