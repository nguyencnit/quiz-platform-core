import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuizStore } from '../../store/useQuizStore';
import api from '../../services/api';
import Timer from '../../components/quiz/Timer';
import QuestionStats from '../../components/quiz/QuestionStats';
import HighlightableText from '../../components/quiz/HighlightableText';
import JsonViewModal from '../../components/common/JsonViewModal';
import ReactMarkdown from 'react-markdown'; // Import ReactMarkdown

interface SubmitAnswerPayload {
    questionId: number;
    selectedOptionId: number | null;
}

export default function ExamRoomPage() {
  const navigate = useNavigate();
  const {
    questions,
    currentQuestionIndex,
    answers,
    sessionId,
    mode,
    durationMinutes,
    toggleAnswer,
    nextQuestion,
    prevQuestion,
    resetQuiz
  } = useQuizStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isFinished, setIsFinished] = useState(false);
  const [highlights, setHighlights] = useState<any[]>([]);
  const [jsonModalOpen, setJsonModalOpen] = useState(false);

  const currentQuestion = questions[currentQuestionIndex];
  const isLastQuestion = currentQuestionIndex === questions.length - 1;
  const isFirstQuestion = currentQuestionIndex === 0;

  useEffect(() => {
    setShowExplanation(false);
    if (currentQuestion) {
        checkBookmarkStatus(currentQuestion.id);
        fetchHighlights(currentQuestion.id);
    }
  }, [currentQuestionIndex, currentQuestion]);

  useEffect(() => {
    if ((!sessionId || questions.length === 0) && !isFinished) {
      navigate('/');
    }
  }, [sessionId, questions, navigate, isFinished]);

  const checkBookmarkStatus = async (questionId: number) => {
      try {
          const res = await api.get(`/bookmarks/${questionId}/status`);
          setIsBookmarked(res.data.isBookmarked);
      } catch (error) {
          console.error('Failed to check bookmark status', error);
      }
  };

  const fetchHighlights = async (questionId: number) => {
      try {
          const res = await api.get(`/highlights/question/${questionId}`);
          setHighlights(res.data);
      } catch (error) {
          console.error('Failed to fetch highlights', error);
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

  const prepareSubmitData = () => {
      const submitAnswers: SubmitAnswerPayload[] = [];
      
      questions.forEach(q => {
          const selectedOptionIds = answers[q.id];
          
          if (selectedOptionIds && selectedOptionIds.length > 0) {
              selectedOptionIds.forEach(optionId => {
                  submitAnswers.push({
                      questionId: q.id,
                      selectedOptionId: optionId,
                  });
              });
          } else {
              submitAnswers.push({
                  questionId: q.id,
                  selectedOptionId: null,
              });
          }
      });
      
      return { answers: submitAnswers };
  };

  const submitExamToBackend = async () => {
      if (!sessionId) return;
      setIsSubmitting(true);
      setIsFinished(true);
      
      try {
          const submitData = prepareSubmitData();
          await api.post(`/exam-sessions/${sessionId}/submit`, submitData);
          
          const finishedSessionId = sessionId;
          resetQuiz();
          navigate(`/result/${finishedSessionId}`, { replace: true });
      } catch (error) {
          console.error('Failed to submit exam', error);
          alert('Failed to submit exam. Please try again.');
          setIsSubmitting(false);
          setIsFinished(false);
      }
  };

  const handleSubmit = async () => {
    if (window.confirm('Are you sure you want to finish the exam and submit your answers?')) {
        await submitExamToBackend();
    }
  };

  const handleTimeUp = async () => {
      await submitExamToBackend();
  };

  const onHighlightAdded = (newHighlight: any) => {
      setHighlights([...highlights, newHighlight]);
  };

  const onHighlightRemoved = (id: number) => {
      setHighlights(highlights.filter(h => h.id !== id));
  };

  const getFormattedJson = () => {
      if (!currentQuestion) return {};
      
      const answers: Record<string, string> = {};
      let correctAnswer = '';

      currentQuestion.options.forEach((opt, index) => {
          const label = String.fromCharCode(65 + index);
          answers[label] = opt.content;
          if (opt.isCorrect) {
              correctAnswer += correctAnswer ? `, ${label}` : label;
          }
      });

      return {
          exam: "AWS Certified Solutions Architect - Associate SAA-C03",
          topic: currentQuestion.topicObj?.id || 1,
          question_number: currentQuestion.externalId ? parseInt(currentQuestion.externalId) : currentQuestion.id,
          question: currentQuestion.content,
          answers: answers,
          correct_answer: correctAnswer,
          timestamp: new Date().toLocaleString(),
          source: currentQuestion.source || "N/A"
      };
  };

  if (!currentQuestion) return <div>Loading...</div>;

  const currentSelectedOptions = answers[currentQuestion.id] || [];
  const isPracticeMode = mode === 'Practice';
  
  const checkAnswer = () => {
      setShowExplanation(true);
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header Section */}
      <div className="flex-none bg-gray-100 px-4 sm:px-6 lg:px-8 py-4">
        <div className="mx-auto max-w-3xl">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                Question {currentQuestionIndex + 1} of {questions.length}
              </h2>
              <div className="text-sm text-gray-500">
                Topic: {currentQuestion.topic}
              </div>
            </div>
            
            <div className="flex items-center gap-4">
               {mode === 'Exam' && durationMinutes > 0 && (
                  <Timer durationInSeconds={durationMinutes * 60} onTimeUp={handleTimeUp} />
               )}
               
               <button 
                  onClick={() => setJsonModalOpen(true)}
                  className="p-2 rounded-full hover:bg-gray-200 text-gray-500"
                  title="View JSON"
               >
                   <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-6 h-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17.25 6.75 22.5 12l-5.25 5.25m-10.5 0L1.5 12l5.25-5.25m7.5-3-4.5 16.5" />
                   </svg>
               </button>

               <button 
                  onClick={toggleBookmark}
                  className={`p-2 rounded-full hover:bg-gray-200 ${isBookmarked ? 'text-yellow-500' : 'text-gray-400'}`}
                  title={isBookmarked ? "Remove Bookmark" : "Bookmark Question"}
               >
                   <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-6 h-6">
                    <path fillRule="evenodd" d="M6.32 2.577a49.255 49.255 0 0111.36 0c1.497.174 2.57 1.46 2.57 2.93V21a.75.75 0 01-1.085.67L12 18.089l-7.165 3.583A.75.75 0 013.75 21V5.507c0-1.47 1.073-2.756 2.57-2.93z" clipRule="evenodd" />
                  </svg>
               </button>

               <button
                  onClick={handleSubmit}
                  disabled={isSubmitting}
                  className="rounded-md bg-red-600 px-3 py-2 text-sm font-semibold text-white shadow-sm hover:bg-red-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 disabled:opacity-50"
               >
                  {isSubmitting ? 'Submitting...' : 'Finish'}
               </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 pb-4">
        <div className="mx-auto max-w-3xl h-full flex flex-col">
          <div className="flex-1 overflow-hidden rounded-t-lg bg-white shadow flex flex-col">
            <div className="flex-1 overflow-y-auto px-4 py-5 sm:p-6">
              <div className="prose max-w-none text-lg font-medium text-gray-900">
                  {/* Use ReactMarkdown for content to render images */}
                  {/* Note: HighlightableText wraps plain text. If we use Markdown, highlighting becomes complex. */}
                  {/* For now, let's render Markdown directly if it contains image, otherwise use HighlightableText */}
                  {/* Or better: Render Markdown, but disable highlighting on images */}
                  
                  {currentQuestion.content.includes('![') ? (
                      <ReactMarkdown>{currentQuestion.content}</ReactMarkdown>
                  ) : (
                      <HighlightableText 
                          text={currentQuestion.content}
                          questionId={currentQuestion.id}
                          highlights={highlights.filter(h => !h.option)}
                          onHighlightAdded={onHighlightAdded}
                          onHighlightRemoved={onHighlightRemoved}
                      />
                  )}
              </div>

              <div className="mt-6 space-y-4">
                {currentQuestion.options.map((option, index) => {
                  const isSelected = currentSelectedOptions.includes(option.id);
                  const label = String.fromCharCode(65 + index);
                  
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
                      className={`relative flex items-center cursor-pointer rounded-lg border p-4 shadow-sm focus:outline-none ${optionStyle}`}
                      onClick={() => handleOptionSelect(option.id)}
                    >
                      <div
                        className={`h-5 w-5 rounded border flex items-center justify-center mr-4 flex-shrink-0 ${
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
                      <div className="flex flex-1">
                        <span className="font-bold mr-2">{label}.</span>
                        <div className="block text-sm font-medium text-gray-900 w-full">
                            <HighlightableText 
                                text={option.content}
                                questionId={currentQuestion.id}
                                optionId={option.id}
                                highlights={highlights.filter(h => h.option?.id === option.id)}
                                onHighlightAdded={onHighlightAdded}
                                onHighlightRemoved={onHighlightRemoved}
                            />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {showExplanation && (
                  <div className="mt-6">
                      {currentQuestion.explanation && (
                        <div className="rounded-md bg-blue-50 p-4 mb-4">
                          <h4 className="text-sm font-bold text-blue-800">Explanation:</h4>
                          <div className="mt-2 text-sm text-blue-700 whitespace-pre-wrap">
                              <ReactMarkdown>{currentQuestion.explanation}</ReactMarkdown>
                          </div>
                        </div>
                      )}
                      <QuestionStats questionId={currentQuestion.id} />
                  </div>
              )}
            </div>
          </div>
          
          {/* Footer Navigation */}
          <div className="flex-none bg-gray-50 px-4 py-4 sm:px-6 flex justify-between items-center rounded-b-lg shadow border-t border-gray-200">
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

      <JsonViewModal 
        isOpen={jsonModalOpen} 
        onClose={() => setJsonModalOpen(false)} 
        data={getFormattedJson()} 
      />
    </div>
  );
}