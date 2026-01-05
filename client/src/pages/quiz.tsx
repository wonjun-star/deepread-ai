import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, BookOpen, CheckCircle2, XCircle } from "lucide-react";

export default function QuizPage() {
  const [, setLocation] = useLocation();
  const [data, setData] = useState<any>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
  const [showResults, setShowResults] = useState(false);

  useEffect(() => {
    const stored = localStorage.getItem("currentQuiz");
    if (!stored) {
      setLocation("/");
      return;
    }
    setData(JSON.parse(stored));
  }, [setLocation]);

  if (!data) return null;

  const handleAnswer = (qIndex: number, optionIndex: number) => {
    if (showResults) return;
    const newAnswers = [...selectedAnswers];
    newAnswers[qIndex] = optionIndex;
    setSelectedAnswers(newAnswers);
  };

  const checkResults = () => {
    setShowResults(true);
  };

  // 선택된 답변 개수 확인 (버튼 활성화용)
  const answeredCount = selectedAnswers.filter((a) => a !== undefined).length;
  const isAllAnswered = answeredCount === 5; // 5문제라고 가정

  return (
    <div className="relative min-h-screen w-full bg-[#020205] font-sans selection:bg-indigo-500/30">
      {/* --- 배경 애니메이션 (Home과 동일) --- */}
      <style>{`
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 10s infinite alternate cubic-bezier(0.4, 0, 0.2, 1);
        }
        .animate-blob-delayed {
          animation: blob 10s infinite alternate-reverse cubic-bezier(0.4, 0, 0.2, 1);
          animation-delay: 2s;
        }
      `}</style>

      {/* --- 배경 레이어 --- */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[60vw] h-[60vw] bg-indigo-900/20 rounded-full mix-blend-screen filter blur-[100px] animate-blob" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] bg-blue-900/20 rounded-full mix-blend-screen filter blur-[100px] animate-blob-delayed" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.15] brightness-100 contrast-150 mix-blend-overlay" />
      </div>

      <div className="relative z-10 max-w-4xl mx-auto px-4 py-8 md:py-12 space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-700">
        {/* 상단 네비게이션 */}
        <Button
          variant="ghost"
          onClick={() => setLocation("/")}
          className="group text-white/60 hover:text-white hover:bg-white/10 -ml-2"
        >
          <ArrowLeft className="h-4 w-4 mr-2 transition-transform group-hover:-translate-x-1" />
          주제 선택으로 돌아가기
        </Button>

        {/* 1. 지문 영역 (Focus Mode) */}
        {/* 배경은 어둡지만, 지문은 읽기 편해야 하므로 '종이' 느낌을 살림 */}
        <div className="relative rounded-[2rem] p-[1px] bg-gradient-to-b from-white/20 to-white/5">
          <Card className="border-none bg-[#0a0a0a]/80 backdrop-blur-xl shadow-2xl rounded-[2rem] overflow-hidden">
            <CardHeader className="border-b border-white/10 bg-white/5 px-8 py-6">
              <div className="flex flex-col space-y-3">
                <div className="flex items-center gap-3 text-sm font-medium text-indigo-300">
                  <Badge
                    variant="outline"
                    className="rounded-full px-3 py-0.5 border-indigo-400/30 text-indigo-300 bg-indigo-500/10"
                  >
                    {data.sourceName}
                  </Badge>
                  <span className="text-white/20">|</span>
                  <span className="text-white/40">
                    {new Date(data.pubDate).toLocaleDateString()}
                  </span>
                </div>
                <CardTitle className="text-2xl md:text-3xl font-bold leading-tight text-white tracking-tight">
                  {data.koreanTitle}
                </CardTitle>
              </div>
            </CardHeader>

            {/* 실제 지문 컨텐츠: 가독성을 위해 밝은 배경 적용 */}
            <CardContent className="p-8 md:p-12 bg-[#fdfbf7]">
              <article className="prose prose-lg prose-slate max-w-none font-serif text-justify leading-9 text-slate-800 whitespace-pre-line selection:bg-indigo-100">
                {data.koreanArticle}
              </article>
            </CardContent>
          </Card>
        </div>

        {/* 2. 문제 영역 */}
        <div className="space-y-8">
          <div className="flex items-center gap-3 pb-2 border-b border-white/10">
            <div className="p-2 rounded-lg bg-white/10 text-white">
              <BookOpen className="h-6 w-6" />
            </div>
            <h2 className="text-2xl font-bold text-white tracking-tight">
              실전 적용 문제{" "}
              <span className="text-white/40 text-lg font-normal ml-2">
                (5문항)
              </span>
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {data.quiz_data.multipleChoice.map((q: any, qIndex: number) => (
              <div
                key={qIndex}
                className="relative group rounded-[1.5rem] p-[1px] bg-gradient-to-b from-white/10 to-transparent transition-all duration-500 hover:from-white/20"
              >
                {/* 유리 카드 배경 */}
                <div className="bg-[#111]/60 backdrop-blur-md rounded-[1.5rem] p-6 md:p-8 border border-white/5 shadow-lg">
                  {/* 질문 */}
                  <h3 className="text-lg md:text-xl font-bold mb-6 text-white/90 leading-relaxed flex gap-3">
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-500/20 text-indigo-300 text-sm font-bold border border-indigo-500/30">
                      Q{qIndex + 1}
                    </span>
                    {q.question}
                  </h3>

                  {/* 보기 */}
                  <div className="space-y-3 pl-1 md:pl-11">
                    {q.options.map((opt: string, optIndex: number) => {
                      const isSelected = selectedAnswers[qIndex] === optIndex;
                      const isCorrect = q.answerIndex === optIndex;

                      let itemClass =
                        "relative flex items-start gap-4 p-4 rounded-xl border cursor-pointer transition-all duration-200 ";

                      // 번호(인덱스) 스타일
                      let indexClass =
                        "flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors ";

                      if (showResults) {
                        if (isCorrect) {
                          itemClass +=
                            "bg-emerald-950/40 border-emerald-500/50 text-emerald-100";
                          indexClass += "bg-emerald-500 text-black";
                        } else if (isSelected && !isCorrect) {
                          itemClass +=
                            "bg-rose-950/40 border-rose-500/50 text-rose-100 opacity-80";
                          indexClass += "bg-rose-500 text-white";
                        } else {
                          itemClass +=
                            "border-transparent text-white/40 opacity-50";
                          indexClass += "bg-white/10 text-white/40";
                        }
                      } else {
                        if (isSelected) {
                          itemClass +=
                            "bg-indigo-600/20 border-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.2)]";
                          indexClass += "bg-indigo-500 text-white";
                        } else {
                          itemClass +=
                            "border-white/5 bg-white/5 text-slate-300 hover:bg-white/10 hover:border-white/10";
                          indexClass +=
                            "bg-white/10 text-slate-400 group-hover:bg-white/20";
                        }
                      }

                      return (
                        <div
                          key={optIndex}
                          className={itemClass}
                          onClick={() => handleAnswer(qIndex, optIndex)}
                        >
                          <div className={indexClass}>{optIndex + 1}</div>
                          <span className="text-base font-medium leading-relaxed">
                            {opt}
                          </span>

                          {/* 결과 아이콘 (채점 후 표시) */}
                          {showResults && isCorrect && (
                            <CheckCircle2 className="absolute right-4 top-4 h-5 w-5 text-emerald-500" />
                          )}
                          {showResults && isSelected && !isCorrect && (
                            <XCircle className="absolute right-4 top-4 h-5 w-5 text-rose-500" />
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* 해설 영역 (아코디언 애니메이션) */}
                  {showResults && (
                    <div className="mt-8 pt-6 border-t border-white/10 animate-in slide-in-from-top-2 fade-in duration-500">
                      <div className="bg-indigo-950/30 rounded-xl p-5 border border-indigo-500/20">
                        <div className="flex items-center gap-2 mb-3 text-indigo-300 font-bold text-sm uppercase tracking-wider">
                          <BookOpen className="h-4 w-4" />
                          Explanation
                        </div>
                        <p className="text-indigo-100/80 leading-7 text-sm md:text-base">
                          {q.explanation}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 하단 버튼 영역 */}
        <div className="flex justify-center pb-20 pt-8">
          {!showResults ? (
            <Button
              size="lg"
              className="h-16 px-12 rounded-full text-lg font-bold bg-white text-black hover:bg-white/90 shadow-[0_0_40px_-10px_rgba(255,255,255,0.3)] transition-all hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
              onClick={checkResults}
              disabled={!isAllAnswered}
            >
              {isAllAnswered
                ? "답안 제출 및 채점하기"
                : `${answeredCount}/5 문제 풀이 중...`}
            </Button>
          ) : (
            <Button
              size="lg"
              variant="outline"
              className="h-16 px-12 rounded-full text-lg font-bold border-white/20 bg-white/5 text-white hover:bg-white/10 hover:border-white/40 backdrop-blur-md transition-all hover:scale-105"
              onClick={() => setLocation("/")}
            >
              다른 주제 살펴보기
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
