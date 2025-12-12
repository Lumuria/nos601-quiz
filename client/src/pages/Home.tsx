import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { CheckCircle2, XCircle, RotateCcw } from 'lucide-react';

interface Question {
  chapter: string;
  question: string;
  answer: string;
  distractors: string[];
  options?: string[];
}

interface QuizState {
  currentQuestion: number;
  score: number;
  answered: boolean;
  selectedAnswer: string | null;
  showResult: boolean;
  quizComplete: boolean;
  answers: { [key: number]: string };
}

export default function Home() {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [quizState, setQuizState] = useState<QuizState>({
    currentQuestion: 0,
    score: 0,
    answered: false,
    selectedAnswer: null,
    showResult: false,
    quizComplete: false,
    answers: {},
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Load quiz data
    fetch('/quiz_data.json')
      .then(res => res.json())
      .then(data => {
        // Shuffle questions and their options
        const shuffledQuestions = data.map((q: Question) => ({
          ...q,
          options: shuffleArray([q.answer, ...q.distractors]),
        }));
        setQuestions(shuffledQuestions);
        setLoading(false);
      })
      .catch(err => {
        console.error('Error loading quiz data:', err);
        setLoading(false);
      });
  }, []);

  const shuffleArray = (array: string[]) => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  };

  const handleAnswerSelect = (answer: string) => {
    if (quizState.answered) return;

    const isCorrect = answer === questions[quizState.currentQuestion].answer;
    const newAnswers = {
      ...quizState.answers,
      [quizState.currentQuestion]: answer,
    };

    setQuizState(prev => ({
      ...prev,
      selectedAnswer: answer,
      answered: true,
      showResult: true,
      score: isCorrect ? prev.score + 1 : prev.score,
      answers: newAnswers,
    }));
  };

  const handleNextQuestion = () => {
    if (quizState.currentQuestion < questions.length - 1) {
      setQuizState(prev => ({
        ...prev,
        currentQuestion: prev.currentQuestion + 1,
        answered: false,
        selectedAnswer: null,
        showResult: false,
      }));
    } else {
      setQuizState(prev => ({
        ...prev,
        quizComplete: true,
      }));
    }
  };

  const handleRestartQuiz = () => {
    // Reload page to restart with shuffled questions
    window.location.reload();
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="p-8 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">جاري تحميل الاختبار...</p>
        </Card>
      </div>
    );
  }

  if (quizState.quizComplete) {
    const percentage = Math.round((quizState.score / questions.length) * 100);
    const isPassed = percentage >= 60;

    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="max-w-md w-full p-8 text-center">
          <div className="mb-6">
            {isPassed ? (
              <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
            ) : (
              <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
            )}
          </div>
          <h2 className="text-2xl font-bold mb-4">
            {isPassed ? 'مبروك! لقد نجحت' : 'حاول مرة أخرى'}
          </h2>
          <div className="bg-blue-50 rounded-lg p-6 mb-6">
            <p className="text-4xl font-bold text-blue-600 mb-2">
              {quizState.score}/{questions.length}
            </p>
            <p className="text-lg text-gray-600">
              النسبة المئوية: {percentage}%
            </p>
          </div>
          <p className="text-gray-600 mb-6">
            {isPassed
              ? 'أداء ممتاز! لقد أتقنت المادة بشكل جيد.'
              : 'لا تيأس، حاول مرة أخرى لتحسين نتيجتك.'}
          </p>
          <Button
            onClick={handleRestartQuiz}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white"
          >
            <RotateCcw className="w-4 h-4 ml-2" />
            إعادة الاختبار
          </Button>
        </Card>
      </div>
    );
  }

  if (questions.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 flex items-center justify-center p-4">
        <Card className="p-8 text-center">
          <p className="text-red-600">حدث خطأ في تحميل الاختبار</p>
        </Card>
      </div>
    );
  }

  const currentQ = questions[quizState.currentQuestion];
  const isAnswerCorrect = quizState.selectedAnswer === currentQ.answer;
  const progress = ((quizState.currentQuestion + 1) / questions.length) * 100;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 py-8 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-blue-900 mb-2">
            اختبار NOS601
          </h1>
          <p className="text-gray-600">نظم التشغيل - المحتوى التفاعلي</p>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-semibold text-gray-700">
              السؤال {quizState.currentQuestion + 1} من {questions.length}
            </span>
            <span className="text-sm font-semibold text-blue-600">
              النقاط: {quizState.score}/{questions.length}
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className="bg-blue-600 h-2 rounded-full transition-all duration-300"
              style={{ width: `${progress}%` }}
            ></div>
          </div>
        </div>

        {/* Question Card */}
        <Card className="p-8 mb-8 shadow-lg">
          <div className="mb-6">
            <span className="inline-block bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm font-semibold mb-4">
              {currentQ.chapter}
            </span>
            <h2 className="text-2xl font-bold text-gray-900">
              {currentQ.question}
            </h2>
          </div>

          {/* Answer Options */}
          <div className="space-y-3 mb-8">
            {currentQ.options?.map((option: string, index: number) => {
              const isSelected = quizState.selectedAnswer === option;
              const isCorrectAnswer = option === currentQ.answer;

              let buttonClass = 'border-2 border-gray-300 hover:border-blue-400 bg-white';
              let textClass = 'text-gray-900';

              if (quizState.showResult) {
                if (isCorrectAnswer) {
                  buttonClass = 'border-2 border-green-500 bg-green-50';
                  textClass = 'text-green-900';
                } else if (isSelected && !isCorrectAnswer) {
                  buttonClass = 'border-2 border-red-500 bg-red-50';
                  textClass = 'text-red-900';
                }
              } else if (isSelected) {
                buttonClass = 'border-2 border-blue-500 bg-blue-50';
                textClass = 'text-blue-900';
              }

              return (
                <button
                  key={index}
                  onClick={() => handleAnswerSelect(option)}
                  disabled={quizState.answered}
                  className={`w-full p-4 rounded-lg text-right transition-all duration-200 ${buttonClass} ${
                    quizState.answered ? 'cursor-default' : 'cursor-pointer'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className={`text-lg font-medium ${textClass}`}>
                      {option}
                    </span>
                    {quizState.showResult && isCorrectAnswer && (
                      <CheckCircle2 className="w-6 h-6 text-green-500" />
                    )}
                    {quizState.showResult &&
                      isSelected &&
                      !isCorrectAnswer && (
                        <XCircle className="w-6 h-6 text-red-500" />
                      )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Result Message */}
          {quizState.showResult && (
            <div
              className={`p-4 rounded-lg mb-6 ${
                isAnswerCorrect
                  ? 'bg-green-100 text-green-800'
                  : 'bg-red-100 text-red-800'
              }`}
            >
              <p className="font-semibold mb-2">
                {isAnswerCorrect ? '✓ إجابة صحيحة!' : '✗ إجابة خاطئة'}
              </p>
              {!isAnswerCorrect && (
                <p className="text-sm">
                  الإجابة الصحيحة: <span className="font-semibold">{currentQ.answer}</span>
                </p>
              )}
            </div>
          )}

          {/* Next Button */}
          {quizState.showResult && (
            <Button
              onClick={handleNextQuestion}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white"
            >
              {quizState.currentQuestion === questions.length - 1
                ? 'إنهاء الاختبار'
                : 'السؤال التالي'}
            </Button>
          )}
        </Card>

        {/* Footer */}
        <div className="text-center text-gray-600 text-sm">
          <p>
            اختبر معلوماتك في مادة نظم التشغيل NOS601 مع إمكانية إعادة الاختبار
            عدة مرات
          </p>
        </div>
      </div>
    </div>
  );
}
