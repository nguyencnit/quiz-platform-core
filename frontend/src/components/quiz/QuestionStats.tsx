import { useEffect, useState } from 'react';
import api from '../../services/api';

interface Stats {
  totalAttempts: number;
  correctCount: number;
  incorrectCount: number;
  accuracy: number;
}

export default function QuestionStats({ questionId }: { questionId: number }) {
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const response = await api.get(`/analytics/question/${questionId}`);
        setStats(response.data);
      } catch (error) {
        console.error('Failed to fetch question stats', error);
      } finally {
        setLoading(false);
      }
    };
    fetchStats();
  }, [questionId]);

  if (loading) return <div className="mt-4 text-xs text-gray-400">Loading stats...</div>;
  
  // Default stats if null
  const displayStats = stats || { totalAttempts: 0, correctCount: 0, incorrectCount: 0, accuracy: 0 };

  return (
    <div className="mt-4 p-3 bg-gray-50 rounded-md border border-gray-200">
      <h5 className="text-xs font-bold text-gray-700 uppercase tracking-wide mb-2">Your Performance History</h5>
      <div className="flex items-center gap-6 text-sm">
        <div className="flex flex-col">
            <span className="text-gray-500 text-xs">Attempts</span>
            <span className="font-medium text-gray-900">{displayStats.totalAttempts}</span>
        </div>
        <div className="flex flex-col">
            <span className="text-gray-500 text-xs">Correct</span>
            <span className="font-medium text-green-600">{displayStats.correctCount}</span>
        </div>
        <div className="flex flex-col">
            <span className="text-gray-500 text-xs">Incorrect</span>
            <span className="font-medium text-red-600">{displayStats.incorrectCount}</span>
        </div>
        <div className="flex flex-col">
            <span className="text-gray-500 text-xs">Accuracy</span>
            <span className="font-medium text-blue-600">{displayStats.accuracy}%</span>
        </div>
      </div>
    </div>
  );
}