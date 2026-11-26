import { useState } from 'react';
import { LabSidebar } from './components/LabSidebar';
import { LabWorkspace } from './components/LabWorkspace';
import { TopBar } from './components/TopBar';
import { MODULES_CATALOG, findLabById } from './data/labs';
import { useLabState } from './hooks/useLabState';

export function App() {
  const [activeLabId, setActiveLabId] = useState('lab-01-gobierno-cuenta');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const activeLab = findLabById(activeLabId);
  const {
    values,
    completedSteps,
    quizAnswers,
    progress,
    setVariable,
    resetVariables,
    toggleStep,
    selectQuizAnswer,
    resetQuiz,
  } = useLabState(activeLab);

  return (
    <div className="flex min-h-screen flex-col">
      <TopBar
        lab={activeLab}
        progressPercent={progress.percent}
        onToggleSidebar={() => setMobileMenuOpen(true)}
      />

      <div className="flex flex-1">
        <LabSidebar
          modules={MODULES_CATALOG}
          activeLabId={activeLab.id}
          onSelectLab={setActiveLabId}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />

        <main className="min-w-0 flex-1">
          <LabWorkspace
            lab={activeLab}
            values={values}
            completedSteps={completedSteps}
            quizAnswers={quizAnswers}
            progress={progress}
            onChangeVariable={setVariable}
            onResetVariables={resetVariables}
            onToggleStep={toggleStep}
            onSelectQuizAnswer={selectQuizAnswer}
            onResetQuiz={resetQuiz}
          />
        </main>
      </div>
    </div>
  );
}

export default App;
