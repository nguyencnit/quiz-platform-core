import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../../services/api';
import type { ExamResult, UserAnswer } from '../../types/quiz.types';

export default function ReviewPage() {
  const { id } = useParams<{ id: string }>();
  const [result, setResult] = useState<ExamResult | null>(null);
  const [loading, setLoading] = useState(true);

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

  if (loading) return <div className="p-8 text-center">Loading review...</div>;
  if (!result) return <div className="p-8 text-center">Result not found</div>;

  // Group user answers by question ID to handle multi-select display
  const answersByQuestion: Record<number, UserAnswer[]> = {};
  result.userAnswers.forEach(ans => {
      if (!answersByQuestion[ans.question.id]) {
          answersByQuestion[ans.question.id] = [];
      }
      answersByQuestion[ans.question.id].push(ans);
  });

  // Get unique questions from user answers
  const uniqueQuestions = Array.from(new Set(result.userAnswers.map(a => a.question.id)))
    .map(qId => result.userAnswers.find(a => a.question.id === qId)?.question)
    .filter((q): q is NonNullable<typeof q> => !!q);

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="mb-6 flex items-center justify-between">
          <h1 className="text-2xl font-bold text-gray-900">Exam Review</h1>
          <Link to="/" className="text-indigo-600 hover:text-indigo-500">
            Back to Dashboard
          </Link>
        </div>

        <div className="space-y-8">
          {uniqueQuestions.map((question, index) => {
            const userAnswersForQ = answersByQuestion[question.id] || [];
            const selectedOptionIds = userAnswersForQ.map(ua => ua.selectedOption?.id);
            
            // Determine if the user got this question fully correct
            // Logic: All correct options must be selected, and no incorrect options selected
            const correctOptionIds = question.options.filter(o => o.isCorrect).map(o => o.id);
            const isFullyCorrect = 
                correctOptionIds.every(id => selectedOptionIds.includes(id)) &&
                selectedOptionIds.every(id => correctOptionIds.includes(id));

            return (
              <div key={question.id} className={`overflow-hidden rounded-lg bg-white shadow border-l-4 ${isFullyCorrect ? 'border-green-500' : 'border-red-500'}`}>
                <div className="px-4 py-5 sm:p-6">
                  <div className="flex items-start justify-between">
                    <h3 className="text-lg font-medium text-gray-900">
                      Question {index + 1}
                    </h3>
                    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${isFullyCorrect ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {isFullyCorrect ? 'Correct' : 'Incorrect'}
                    </span>
                  </div>
                  
                  <div className="mt-4 prose max-w-none text-gray-900 whitespace-pre-wrap">
                    {question.content}
                  </div>

                  <div className="mt-6 space-y-3">
                    {question.options.map((option) => {
                      const isSelected = selectedOptionIds.includes(option.id);
                      const isCorrect = option.isCorrect;
                      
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
                          <span className="text-sm font-medium text-gray-900">{option.content}</span>
                          {icon && <div className="ml-3 text-sm font-medium">{icon}</div>}
                        </div>
                      );
                    })}
                  </div>

                  {question.explanation && (
                    <div className="mt-6 rounded-md bg-blue-50 p-4">
                      <h4 className="text-sm font-bold text-blue-800">Explanation:</h4>
                      <p className="mt-2 text-sm text-blue-700 whitespace-pre-wrap">{question.explanation}</p>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}