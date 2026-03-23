import { useState } from "react";
import { learningModules, getCategoryColor } from "../../data/learningContent";
import PracticalExercise from "./PracticalExercise";
import "./Learn.css";

function Learn() {
  const [selectedModule, setSelectedModule] = useState(null);
  const [selectedLesson, setSelectedLesson] = useState(null);
  const [showPractical, setShowPractical] = useState(false);
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState(0);
  const [completedExercises, setCompletedExercises] = useState(new Set());
  const [totalPoints, setTotalPoints] = useState(0);

  const handleModuleSelect = (module) => {
    setSelectedModule(module);
    setSelectedLesson(null);
    setShowPractical(false);
  };

  const handleLessonSelect = (lesson) => {
    setSelectedLesson(lesson);
    setShowPractical(false);
    setCurrentExerciseIndex(0);
  };

  const handleStartPractical = () => {
    setShowPractical(true);
    setCurrentExerciseIndex(0);
  };

  const handleExerciseComplete = (points) => {
    const exerciseId = `${selectedLesson.id}-${currentExerciseIndex}`;
    setCompletedExercises(prev => new Set([...prev, exerciseId]));
    setTotalPoints(prev => prev + points);
  };

  const handleNextExercise = () => {
    if (currentExerciseIndex < selectedLesson.practicalExercises.length - 1) {
      setCurrentExerciseIndex(prev => prev + 1);
    } else {
      // Lesson completed
      setShowPractical(false);
    }
  };

  const handlePreviousExercise = () => {
    if (currentExerciseIndex > 0) {
      setCurrentExerciseIndex(prev => prev - 1);
    }
  };

  const handleBackToModules = () => {
    setSelectedModule(null);
    setSelectedLesson(null);
    setShowPractical(false);
  };

  const handleBackToLessons = () => {
    setSelectedLesson(null);
    setShowPractical(false);
  };

  // Module selection view
  if (!selectedModule) {
    return (
      <div className="learn-container">
        <div className="learn-header">
          <h1>📚 Learn Chess</h1>
          <p>Master chess through interactive lessons and practical exercises</p>
          <div className="learn-stats">
            <span className="stat-item">
              🏆 Total Points: {totalPoints}
            </span>
            <span className="stat-item">
              ✅ Completed: {completedExercises.size}
            </span>
          </div>
        </div>

        <div className="modules-grid">
          {learningModules.map(module => (
            <div
              key={module.id}
              className="module-card"
              onClick={() => handleModuleSelect(module)}
              style={{ borderColor: getCategoryColor(module.category) }}
            >
              <div className="module-icon" style={{ backgroundColor: getCategoryColor(module.category) }}>
                {module.icon}
              </div>
              <h3>{module.title}</h3>
              <p className="module-category">{module.category.toUpperCase()}</p>
              <p className="module-lessons">{module.lessons.length} Lessons</p>
              <div className="module-progress">
                {module.lessons.reduce((acc, lesson) => {
                  const completed = lesson.practicalExercises.filter(
                    (ex, idx) => completedExercises.has(`${lesson.id}-${idx}`)
                  ).length;
                  return acc + completed;
                }, 0)} / {module.lessons.reduce((acc, lesson) => acc + lesson.practicalExercises.length, 0)} Exercises
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // Lesson selection view
  if (!selectedLesson) {
    return (
      <div className="learn-container">
        <div className="learn-header">
          <button className="btn-back" onClick={handleBackToModules}>
            ← Back to Modules
          </button>
          <h1>{selectedModule.icon} {selectedModule.title}</h1>
          <p className="module-category-badge" style={{ backgroundColor: getCategoryColor(selectedModule.category) }}>
            {selectedModule.category.toUpperCase()}
          </p>
        </div>

        <div className="lessons-list">
          {selectedModule.lessons.map(lesson => {
            const completedCount = lesson.practicalExercises.filter(
              (ex, idx) => completedExercises.has(`${lesson.id}-${idx}`)
            ).length;
            const totalExercises = lesson.practicalExercises.length;
            const progress = (completedCount / totalExercises) * 100;

            return (
              <div
                key={lesson.id}
                className="lesson-card"
                onClick={() => handleLessonSelect(lesson)}
              >
                <div className="lesson-header">
                  <h3>{lesson.title}</h3>
                  <span className="lesson-badge">
                    {completedCount}/{totalExercises} ✓
                  </span>
                </div>
                <div className="lesson-progress-bar">
                  <div 
                    className="lesson-progress-fill" 
                    style={{ 
                      width: `${progress}%`,
                      backgroundColor: getCategoryColor(selectedModule.category)
                    }}
                  />
                </div>
                <p className="lesson-preview">
                  {lesson.theory.substring(0, 100)}...
                </p>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Lesson view (theory + practical)
  if (!showPractical) {
    return (
      <div className="learn-container">
        <div className="learn-header">
          <button className="btn-back" onClick={handleBackToLessons}>
            ← Back to Lessons
          </button>
          <h1>{selectedLesson.title}</h1>
        </div>

        <div className="lesson-content">
          <div className="theory-section">
            <h2>📖 Theory</h2>
            <div className="theory-text">
              {selectedLesson.theory.split('\n').map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </div>
          </div>

          <div className="practical-section-header">
            <h2>🎯 Practical Exercises</h2>
            <p>Apply what you've learned with {selectedLesson.practicalExercises.length} interactive exercises</p>
            <button 
              className="btn btn-primary btn-large"
              onClick={handleStartPractical}
            >
              Start Exercises →
            </button>
          </div>

          <div className="exercises-preview">
            {selectedLesson.practicalExercises.map((exercise, idx) => {
              const isCompleted = completedExercises.has(`${selectedLesson.id}-${idx}`);
              return (
                <div key={exercise.id} className={`exercise-preview ${isCompleted ? 'completed' : ''}`}>
                  <span className="exercise-number">{idx + 1}</span>
                  <span className="exercise-title">{exercise.instruction}</span>
                  {isCompleted && <span className="exercise-check">✓</span>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // Practical exercise view
  const currentExercise = selectedLesson.practicalExercises[currentExerciseIndex];
  const isLastExercise = currentExerciseIndex === selectedLesson.practicalExercises.length - 1;

  return (
    <div className="learn-container">
      <div className="learn-header">
        <button className="btn-back" onClick={() => setShowPractical(false)}>
          ← Back to Theory
        </button>
        <h1>{selectedLesson.title} - Practice</h1>
        <div className="exercise-progress">
          Exercise {currentExerciseIndex + 1} of {selectedLesson.practicalExercises.length}
        </div>
      </div>

      <div className="practical-container">
        <PracticalExercise
          key={`${selectedLesson.id}-${currentExerciseIndex}`}
          exercise={currentExercise}
          onComplete={handleExerciseComplete}
          onNext={handleNextExercise}
          onPrevious={currentExerciseIndex > 0 ? handlePreviousExercise : null}
          isLastExercise={isLastExercise}
        />
      </div>
    </div>
  );
}

export default Learn;
