import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuizStore } from '../../store/useQuizStore';
import api from '../../services/api';
import Timer from '../../components/quiz/Timer';

interface SubmitAnswerPayload {
    questionId: number;
    selectedOptionId: number;
}

export default function ExamRoomPage() {
  const navigate = useNavigate();
  const {
    questions,
    currentQuestionIndex,
    answers,
    sessionId,
    mode,
    toggleAnswer,
    nextQuestion,
    prevQuestion,
    resetQuiz
  } = useQuizStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);

  const currentQuestion = questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === questions.length - 1;
  const isFirstQuestion = currentQuestionIndex === 0;

  useEffect(() => {
    setShowExplanation(false);
    // Check bookmark status when question changes
    if (currentQuestion) {
        checkBookmarkStatus(currentQuestion.id);
    }
  }, [currentQuestionIndex, currentQuestion]);

  useEffect(() => {
    if (!sessionId || questions.length === 0) {
      navigate('/');
    }
  }, [sessionId, questions, navigate]);

  const checkBookmarkStatus = async (questionId: number) => {
      try {
          const res = await api.get(`/bookmarks/${questionId}/status`);
          setIsBookmarked(res.data.isBookmarked);
      } catch (error) {
          console.error('Failed to check bookmark status', error);
      }
  };

  const toggleBookmark = async () => {
      if (!currentQuestion) return;
      try {
          if (isBookmarked) {
              await api.delete(`/bookmarks/${currentQuestion.id}`);
              setIsBookmarked(false);
          } else {
              await api.post(`/bookmarks/${currentQuestion.id}`);
              setIsBookmarked(true);
          }
      } catch (error) {
          console.error('Failed to toggle bookmark', error);
      }
  };

  const handleOptionSelect = (optionId: number) => {
    if (currentQuestion && !showExplanation) {
      toggleAnswer(currentQuestion.id, optionId);
    }
  };

  const handleSubmit = async () => {
    if (!sessionId) return;
    setIsSubmitting(true);
    try {
      const submitAnswers: SubmitAnswerPayload[] = [];
      Object.entries(answers).forEach(([questionId, selectedOptionIds]) => {
        selectedOptionIds.forEach(optionId => {
            submitAnswers.push({
                questionId: Number(questionId),
                selectedOptionId: Number(optionId),
            });
        });
      });

      const submitData = {
        answers: submitAnswers,
      };
      
      await api.post(`/exam-sessions/${sessionId}/submit`, submitData);
      resetQuiz();
      navigate(`/result/${sessionId}`);
    } catch (error) {
      console.error('Failed to submit exam', error);
      setIsSubmitting(false);
    }
  };

  if (!currentQuestion) return <div>Loading...</div>;

  const currentSelectedOptions = answers[currentQuestion.id] || [];
  
  const isPracticeMode = mode === 'Practice';
  
  const checkAnswer = () => {
      setShowExplanation(true);
  };

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-3xl">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-semibold text-gray-900">
              Question {currentQuestionIndex + 1} of {questions.length}
            </h2>
            <div className="text-sm text-gray-500">
              Topic: {currentQuestion.topic}
            </div>
          </div>
          
          <div className="flex items-center gap-4">
             {mode === 'Exam' && (
                <Timer durationInSeconds={130 * 60} onTimeUp={handleSubmit} />
             )}
             <button 
                onClick={toggleBookmark}
                className={`p-2 rounded-full hover:bg-gray-200 ${isBookmarked ? 'text-yellow-500' : 'text-gray-400'}`}
                title={isBookmarked ? "Remove Bookmark" : "Bookmark Question"}
             >
                 <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                  <path fillRule="evenodd" d="M6.32 2.577a49.255 49.255 0 0111.36 0c1.497.174 2.57 1.46 2.57 2.93V21a.75.75 0 01-1.085.67L12 18.089l-7.165 3.583A.75.75 0 013.75 21V5.507c0-1.47 1.073-2.756 2.57-2.93z" clipRule="evenodd" />
                </svg>
             </button>
          </div>
        </div>

        <div className="overflow-hidden rounded-lg bg-white shadow">
          <div className="px-4 py-5 sm:p-6">
            <div className="prose max-w-none">
              <p className="text-lg font-medium text-gray-900 whitespace-pre-wrap">{currentQuestion.content}</p>
            </div>

            <div className="mt-6 space-y-4">
              {currentQuestion.options.map((option) => {
                const isSelected = currentSelectedOptions.includes(option.id);
                
                let optionStyle = isSelected
                        ? 'border-indigo-600 ring-2 ring-indigo-600 bg-indigo-50'
                        : 'border-gray-300 hover:border-gray-400';
                
                if (showExplanation) {
                    const isCorrect = option.isCorrect;
                    if (isCorrect) {
                        optionStyle = 'bg-green-50 border-green-500 ring-1 ring-green-500';
                    } else if (isSelected && !isCorrect) {
                        optionStyle = 'bg-red-50 border-red-500 ring-1 ring-red-500';
                    } else {
                        optionStyle = 'border-gray-200 opacity-50';
                    }
                }

                return (
                  <div
                    key={option.id}
                    className={`relative flex cursor-pointer rounded-lg border p-4 shadow-sm focus:outline-none ${optionStyle}`}
                    onClick={() => handleOptionSelect(option.id)}
                  >
                    <div className="flex flex-1">
                      <div className="flex flex-col">
                        <span className="block text-sm font-medium text-gray-900">
                          {option.content}
                        </span>
                      </div>
                    </div>
                    <div
                      className={`h-5 w-5 rounded border flex items-center justify-center ml-3 ${
                        isSelected
                          ? 'border-indigo-600 bg-indigo-600'
                          : 'border-gray-300 bg-white'
                      }`}
                    >
                      {isSelected && (
                        <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                        </svg>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {showExplanation && currentQuestion.explanation && (
                <div className="mt-6 rounded-md bg-blue-50 p-4">
                  <h4 className="text-sm font-bold text-blue-800">Explanation:</h4>
                  <p className="mt-2 text-sm text-blue-700 whitespace-pre-wrap">{currentQuestion.explanation}</p>
                </div>
            )}

          </div>
          <div className="bg-gray-50 px-4 py-4 sm:px-6 flex justify-between items-center">
            <button
              type="button"
              disabled={isFirstQuestion}
              onClick={prevQuestion}
              className={`rounded-md px-3 py-2 text-sm font-semibold shadow-sm ring-1 ring-inset ${
                isFirstQuestion
                  ? 'bg-gray-100 text-gray-400 ring-gray-200 cursor-not-allowed'
                  : 'bg-white text-gray-900 ring-gray-300 hover:bg-gray-50'
              }`}
            >
              Previous
            </button>
            
            {isPracticeMode && !showExplanation && (
                 <button
                 type="button"
                 onClick={checkAnswer}
                 disabled={currentSelectedOptions.length === 0}
                 className="rounded-md bg-yellow-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-yellow-500 disabled:opacity-50"
               >
                 Check Answer
               </button>
            )}

            {isLastQuestion ? (
              <button
                type="button"
                onClick={handleSubmit}
                disabled={isSubmitting}
                className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 disabled:opacity-50"
              >
                {isSubmitting ? 'Submitting...' : 'Submit Exam'}
              </button>
            ) : (
              <button
                type="button"
                onClick={nextQuestion}
                className="rounded-md bg-white px-3 py-2 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
              >
                Next
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}