import { useEffect, useState } from 'react';
import { useParams, Link, useLocation } from 'react-router-dom';
import api from '../../services/api';
import type { ExamResult, UserAnswer } from '../../types/quiz.types';
import QuestionStats from '../../components/quiz/QuestionStats';
import JsonViewModal from '../../components/common/JsonViewModal';
import ReactMarkdown from 'react-markdown';

export default function ReviewPage() {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const [result, setResult] = useState<ExamResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [jsonModalOpen, setJsonModalOpen] = useState(false);

  useEffect(() => {
    const fetchResult = async () => {
      try {
        const response = await api.get(`/exam-sessions/${id}`);
        setResult(response.data);
      } catch (error) {
        console.error('Failed to fetch result', error);
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchResult();
    }
  }, [id]);

  const getUniqueQuestions = (examResult: ExamResult) => {
      return Array.from(new Set(examResult.userAnswers.map(a => a.question.id)))
        .map(qId => examResult.userAnswers.find(a => a.question.id === qId)?.question)
        .filter((q): q is NonNullable<typeof q> => !!q)
        .sort((a, b) => a.id - b.id);
  };

  useEffect(() => {
      if (!loading && result && location.hash) {
          const questionId = parseInt(location.hash.replace('#question-', ''), 10);
          if (!isNaN(questionId)) {
              const uniqueQuestions = getUniqueQuestions(result);
              const index = uniqueQuestions.findIndex(q => q.id === questionId);
              if (index !== -1) {
                  setCurrentQuestionIndex(index);
              }
          }
      }
  }, [loading, result, location.hash]);

  if (loading) return <div className="p-8 text-center">Loading review...</div>;
  if (!result) return <div className="p-8 text-center">Result not found</div>;

  const answersByQuestion: Record<number, UserAnswer[]> = {};
  result.userAnswers.forEach(ans => {
      if (!answersByQuestion[ans.question.id]) {
          answersByQuestion[ans.question.id] = [];
      }
      answersByQuestion[ans.question.id].push(ans);
  });

  const uniqueQuestions = getUniqueQuestions(result);
  const question = uniqueQuestions[currentQuestionIndex];
  
  if (!question) return <div>Question not found</div>;

  const userAnswersForQ = answersByQuestion[question.id] || [];
  const selectedOptionIds = userAnswersForQ
      .map(ua => ua.selectedOption?.id)
      .filter((id): id is number => id !== undefined);
  
  const correctOptionIds = question.options.filter(o => o.isCorrect).map(o => o.id);
  
  const isSkipped = selectedOptionIds.length === 0;
  const isFullyCorrect = 
      !isSkipped &&
      correctOptionIds.every(id => selectedOptionIds.includes(id)) &&
      selectedOptionIds.every(id => correctOptionIds.includes(id));

  let statusBadge;
  let borderClass;

  if (isSkipped) {
      statusBadge = <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-gray-100 text-gray-800">Skipped</span>;
      borderClass = 'border-gray-300';
  } else if (isFullyCorrect) {
      statusBadge = <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-green-100 text-green-800">Correct</span>;
      borderClass = 'border-green-500';
  } else {
      statusBadge = <span className="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-red-100 text-red-800">Incorrect</span>;
      borderClass = 'border-red-500';
  }

  const nextQuestion = () => {
      if (currentQuestionIndex < uniqueQuestions.length - 1) {
          setCurrentQuestionIndex(prev => prev + 1);
      }
  };

  const prevQuestion = () => {
      if (currentQuestionIndex > 0) {
          setCurrentQuestionIndex(prev => prev - 1);
      }
  };

  const getFormattedJson = () => {
      if (!question) return {};
      
      const answers: Record<string, string> = {};
      let correctAnswer = '';

      question.options.forEach((opt, index) => {
          const label = String.fromCharCode(65 + index);
          answers[label] = opt.content;
          if (opt.isCorrect) {
              correctAnswer += correctAnswer ? `, ${label}` : label;
          }
      });

      return {
          exam: "AWS Certified Solutions Architect - Associate SAA-C03",
          topic: 1,
          question_number: question.id,
          question: question.content,
          answers: answers,
          correct_answer: correctAnswer,
          timestamp: new Date().toLocaleString(),
          source: "N/A"
      };
  };

  return (
    <div className="flex flex-col h-screen bg-gray-100">
      {/* Header */}
      <div className="flex-none bg-gray-100 px-4 sm:px-6 lg:px-8 py-4">
        <div className="mx-auto max-w-3xl flex items-center justify-between">
          <div>
             <h1 className="text-xl font-bold text-gray-900">Exam Review</h1>
             <div className="text-sm text-gray-500">Question {currentQuestionIndex + 1} of {uniqueQuestions.length}</div>
          </div>
          <div className="flex items-center gap-4">
              <button 
                  onClick={() => setJsonModalOpen(true)}
                  className="text-gray-500 hover:text-gray-900 text-sm font-medium"
              >
                  View JSON
              </button>
              <Link to={`/result/${id}`} className="text-indigo-600 hover:text-indigo-500 font-medium">
                Back to Result
              </Link>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 lg:px-8 pb-4">
        <div className="mx-auto max-w-3xl h-full flex flex-col">
            <div className={`flex-1 overflow-hidden rounded-t-lg bg-white shadow flex flex-col border-t-4 ${borderClass}`}>
                <div className="flex-1 overflow-y-auto px-4 py-5 sm:p-6">
                    <div className="flex items-start justify-between mb-4">
                        <h3 className="text-lg font-medium text-gray-900">
                        Question {currentQuestionIndex + 1}
                        </h3>
                        {statusBadge}
                    </div>

                    <div className="prose max-w-none text-gray-900 whitespace-pre-wrap">
                        <ReactMarkdown>{question.content}</ReactMarkdown>
                    </div>

                    <div className="mt-6 space-y-3">
                        {question.options.map((option, optIndex) => {
                        const isSelected = selectedOptionIds.includes(option.id);
                        const isCorrect = option.isCorrect;
                        const label = String.fromCharCode(65 + optIndex);
                        
                        let optionStyle = "border-gray-200";
                        let icon = null;

                        if (isSelected && isCorrect) {
                            optionStyle = "bg-green-50 border-green-500 ring-1 ring-green-500";
                            icon = <span className="text-green-600">✓ Your correct answer</span>;
                        } else if (isSelected && !isCorrect) {
                            optionStyle = "bg-red-50 border-red-500 ring-1 ring-red-500";
                            icon = <span className="text-red-600">✗ Your incorrect answer</span>;
                        } else if (!isSelected && isCorrect) {
                            optionStyle = "bg-green-50 border-green-500 border-dashed";
                            icon = <span className="text-green-600">✓ Correct answer</span>;
                        }

                        return (
                            <div key={option.id} className={`relative flex items-center justify-between rounded-lg border p-4 ${optionStyle}`}>
                            <div className="flex items-center">
                                <span className="font-bold mr-2">{label}.</span>
                                <span className="text-sm font-medium text-gray-900">{option.content}</span>
                            </div>
                            {icon && <div className="ml-3 text-sm font-medium">{icon}</div>}
                            </div>
                        );
                        })}
                    </div>

                    <div className="mt-6">
                        {question.explanation && (
                            <div className="rounded-md bg-blue-50 p-4 mb-4">
                            <h4 className="text-sm font-bold text-blue-800">Explanation:</h4>
                            <div className="mt-2 text-sm text-blue-700 whitespace-pre-wrap">
                                <ReactMarkdown>{question.explanation}</ReactMarkdown>
                            </div>
                            </div>
                        )}
                        
                        <QuestionStats questionId={question.id} />
                    </div>
                </div>
            </div>

            {/* Footer Navigation */}
            <div className="flex-none bg-gray-50 px-4 py-4 sm:px-6 flex justify-between items-center rounded-b-lg shadow border-t border-gray-200">
                <button
                    onClick={prevQuestion}
                    disabled={currentQuestionIndex === 0}
                    className={`rounded-md px-3 py-2 text-sm font-semibold shadow-sm ring-1 ring-inset ${
                        currentQuestionIndex === 0
                        ? 'bg-gray-100 text-gray-400 ring-gray-200 cursor-not-allowed'
                        : 'bg-white text-gray-900 ring-gray-300 hover:bg-gray-50'
                    }`}
                >
                    Previous
                </button>
                
                <button
                    onClick={nextQuestion}
                    disabled={currentQuestionIndex === uniqueQuestions.length - 1}
                    className={`rounded-md px-3 py-2 text-sm font-semibold shadow-sm ring-1 ring-inset ${
                        currentQuestionIndex === uniqueQuestions.length - 1
                        ? 'bg-gray-100 text-gray-400 ring-gray-200 cursor-not-allowed'
                        : 'bg-white text-gray-900 ring-gray-300 hover:bg-gray-50'
                    }`}
                >
                    Next
                </button>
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