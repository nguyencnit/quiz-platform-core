import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import api from '../../services/api';
import type { ExamResult, UserAnswer } from '../../types/quiz.types';

export default function ResultPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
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

  const downloadPdf = async () => {
      try {
          const response = await api.get(`/exam-sessions/${id}/pdf`, {
              responseType: 'blob', // Important for binary data
          });
          
          // Create a link to download the blob
          const url = window.URL.createObjectURL(new Blob([response.data]));
          const link = document.createElement('a');
          link.href = url;
          link.setAttribute('download', `exam-report-${id}.pdf`);
          document.body.appendChild(link);
          link.click();
          link.parentNode?.removeChild(link);
      } catch (error) {
          console.error('Failed to download PDF', error);
          alert('Failed to download PDF');
      }
  };

  if (loading) return <div className="p-8 text-center">Loading result...</div>;
  if (!result) return <div className="p-8 text-center">Result not found</div>;

  const percentage = Math.round((result.score / result.totalQuestions) * 100);
  const isPassed = percentage >= 72;

  const questionStatus: Record<number, 'correct' | 'incorrect' | 'skipped'> = {};
  
  const answersByQuestion: Record<number, UserAnswer[]> = {};
  result.userAnswers.forEach(ans => {
      if (!answersByQuestion[ans.question.id]) {
          answersByQuestion[ans.question.id] = [];
      }
      answersByQuestion[ans.question.id].push(ans);
  });

  const uniqueQuestions = Array.from(new Set(result.userAnswers.map(a => a.question.id)))
    .map(qId => result.userAnswers.find(a => a.question.id === qId)?.question)
    .filter((q): q is NonNullable<typeof q> => !!q)
    .sort((a, b) => a.id - b.id);

  uniqueQuestions.forEach(q => {
      const userAns = answersByQuestion[q.id] || [];
      const selectedOptionIds = userAns
          .map(ua => ua.selectedOption?.id)
          .filter((id): id is number => id !== undefined);
          
      const correctOptionIds = q.options.filter(o => o.isCorrect).map(o => o.id);
      
      const isSkipped = selectedOptionIds.length === 0;
      
      const isFullyCorrect = 
          !isSkipped &&
          correctOptionIds.every(id => selectedOptionIds.includes(id)) &&
          selectedOptionIds.every(id => correctOptionIds.includes(id));
      
      if (isSkipped) {
          questionStatus[q.id] = 'skipped';
      } else if (isFullyCorrect) {
          questionStatus[q.id] = 'correct';
      } else {
          questionStatus[q.id] = 'incorrect';
      }
  });

  const handleReviewClick = (questionId: number) => {
      navigate(`/review/${id}#question-${questionId}`);
  };

  return (
    <div className="min-h-screen bg-gray-100 py-10 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-4xl">
        <div className="overflow-hidden rounded-lg bg-white shadow mb-8">
          <div className="px-4 py-5 sm:p-6 text-center">
            <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
              Exam Result
            </h2>
            
            <div className="mt-8 flex justify-center">
              <div className={`rounded-full p-8 border-4 ${isPassed ? 'border-green-500 text-green-600' : 'border-red-500 text-red-600'}`}>
                <span className="text-5xl font-bold">{percentage}%</span>
              </div>
            </div>

            <div className="mt-6">
              <h3 className={`text-2xl font-semibold ${isPassed ? 'text-green-600' : 'text-red-600'}`}>
                {isPassed ? 'PASSED' : 'FAILED'}
              </h3>
              <p className="mt-2 text-gray-600">
                You scored {result.score} out of {result.totalQuestions} questions.
              </p>
            </div>

            <div className="mt-10 flex justify-center gap-4">
              <Link
                to="/"
                className="rounded-md bg-indigo-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600"
              >
                Back to Dashboard
              </Link>
              <Link
                to={`/review/${id}`}
                className="rounded-md bg-white px-3.5 py-2.5 text-sm font-semibold text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50"
              >
                Review All Answers
              </Link>
              <button
                onClick={downloadPdf}
                className="rounded-md bg-gray-100 px-3.5 py-2.5 text-sm font-semibold text-gray-700 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-200"
              >
                Download PDF
              </button>
            </div>
          </div>
        </div>

        {/* Question Analysis Grid */}
        <div className="overflow-hidden rounded-lg bg-white shadow">
            <div className="px-4 py-5 sm:p-6">
                <h3 className="text-lg font-medium leading-6 text-gray-900 mb-4">Question Analysis</h3>
                <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 gap-3">
                    {uniqueQuestions.map((q, index) => {
                        const status = questionStatus[q.id];
                        let bgClass = 'bg-gray-200 text-gray-700'; // Skipped/Default
                        if (status === 'correct') bgClass = 'bg-green-500 text-white';
                        if (status === 'incorrect') bgClass = 'bg-red-400 text-white';

                        return (
                            <button
                                key={q.id}
                                onClick={() => handleReviewClick(q.id)}
                                className={`flex items-center justify-center h-10 w-10 rounded-md font-semibold text-sm ${bgClass} hover:opacity-80 transition-opacity`}
                                title={`Question ${index + 1}: ${status}`}
                            >
                                {index + 1}
                            </button>
                        );
                    })}
                </div>
                <div className="mt-6 flex gap-4 text-sm text-gray-500 justify-center sm:justify-start">
                    <div className="flex items-center gap-2"><div className="w-4 h-4 bg-green-500 rounded"></div> Correct</div>
                    <div className="flex items-center gap-2"><div className="w-4 h-4 bg-red-400 rounded"></div> Incorrect</div>
                    <div className="flex items-center gap-2"><div className="w-4 h-4 bg-gray-200 rounded"></div> Skipped</div>
                </div>
            </div>
        </div>
      </div>
    </div>
  );
}