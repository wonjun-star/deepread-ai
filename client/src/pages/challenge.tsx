import { useEffect, useState, useRef } from "react";
import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
    Loader2,
    Clock,
    CheckCircle2,
    Lock,
    PlayCircle,
    AlertCircle,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function ChallengePage() {
    const [, setLocation] = useLocation();
    const { toast } = useToast();

    const [articles, setArticles] = useState<any[]>([]);
    const [currentStep, setCurrentStep] = useState(0);
    const [loading, setLoading] = useState(true);

    // 미리 로딩된 퀴즈 저장소
    const [preloadedQuizzes, setPreloadedQuizzes] = useState<
        Record<number, any>
    >({});

    const [quizData, setQuizData] = useState<any>(null);
    const [selectedAnswers, setSelectedAnswers] = useState<number[]>([]);
    const [totalScore, setTotalScore] = useState(0);

    const [timeLeft, setTimeLeft] = useState(1800);
    const timerRef = useRef<NodeJS.Timeout | null>(null);

    // 1. 초기 로드
    useEffect(() => {
        const stored = localStorage.getItem("challengeArticles");
        if (stored) {
            const parsedArticles = JSON.parse(stored);
            setArticles(parsedArticles);
            setLoading(false);
            preloadQuiz(0, parsedArticles);
        } else {
            setLocation("/");
        }
    }, [setLocation]);

    // 2. 타이머
    useEffect(() => {
        timerRef.current = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    finishChallenge();
                    return 0;
                }
                return prev - 1;
            });
        }, 1000);
        return () => {
            if (timerRef.current) clearInterval(timerRef.current);
        };
    }, []);

    // 백그라운드 프리로딩
    const preloadQuiz = async (index: number, articleList: any[]) => {
        if (index >= articleList.length) return;
        if (preloadedQuizzes[index]) return;

        try {
            const res = await fetch("/api/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(articleList[index]),
            });
            const data = await res.json();
            setPreloadedQuizzes((prev) => ({ ...prev, [index]: data }));
        } catch (e) {
            console.error("Pre-load failed", e);
        }
    };

    // 퀴즈 열기
    const openQuiz = async (index: number) => {
        if (index !== currentStep || quizData) return;

        if (preloadedQuizzes[index]) {
            setQuizData(preloadedQuizzes[index]);
            setSelectedAnswers([]);
            preloadQuiz(index + 1, articles);
        } else {
            setQuizData({ loading: true });
            const res = await fetch("/api/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(articles[index]),
            });
            const data = await res.json();
            setQuizData(data);
            setSelectedAnswers([]);
            preloadQuiz(index + 1, articles);
        }
    };

    // 제출 로직
    const submitSection = () => {
        let sectionScore = 0;
        quizData.quiz_data.multipleChoice.forEach((q: any, i: number) => {
            if (selectedAnswers[i] === q.answerIndex) sectionScore++;
        });
        const newTotalScore = totalScore + sectionScore;
        setTotalScore(newTotalScore);

        setQuizData(null);
        const nextStep = currentStep + 1;

        if (nextStep >= articles.length) {
            finishChallenge(newTotalScore);
        } else {
            setCurrentStep(nextStep);
            toast({
                title: "Section Completed",
                description: "다음 지문으로 이동합니다.",
                className: "bg-emerald-600 text-white border-none",
            });
        }
    };

    const finishChallenge = (finalScore?: number) => {
        const scoreToSave = finalScore !== undefined ? finalScore : totalScore;
        const resultData = {
            score: scoreToSave,
            totalQuestions: articles.length * 3,
            timeLeft: timeLeft,
        };
        localStorage.setItem("challengeResult", JSON.stringify(resultData));
        setLocation("/result");
    };

    const formatTime = (seconds: number) => {
        const m = Math.floor(seconds / 60);
        const s = seconds % 60;
        return `${m}:${s < 10 ? "0" : ""}${s}`;
    };

    if (loading) return null;

    return (
        <div className="relative min-h-screen w-full bg-[#020205] font-sans selection:bg-indigo-500/30 pb-32">
            {/* --- 배경 애니메이션 --- */}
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
            <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[60vw] h-[60vw] bg-indigo-900/20 rounded-full mix-blend-screen filter blur-[100px] animate-blob" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] bg-blue-900/20 rounded-full mix-blend-screen filter blur-[100px] animate-blob-delayed" />
                <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.15] brightness-100 contrast-150 mix-blend-overlay" />
            </div>

            <div className="relative z-10 max-w-4xl mx-auto px-4 pt-6">
                {/* --- 1. 상단 HUD (Sticky Glass Bar) --- */}
                <div className="sticky top-6 z-50 mb-8 animate-in slide-in-from-top-4 duration-700">
                    <div className="flex items-center justify-between bg-[#111]/80 backdrop-blur-xl border border-white/10 rounded-full shadow-[0_8px_32px_rgba(0,0,0,0.5)] px-6 py-3">
                        <div className="flex items-center gap-3">
                            <div className="hidden md:flex items-center justify-center h-8 w-8 rounded-full bg-indigo-500/20 text-indigo-300">
                                <CheckCircle2 className="h-5 w-5" />
                            </div>
                            <span className="font-bold text-slate-200">
                                실전 모의고사{" "}
                                <span className="text-white/40 font-normal text-sm ml-1">
                                    (3문항씩)
                                </span>
                            </span>
                        </div>

                        {/* 타이머 */}
                        <div
                            className={`flex items-center gap-2 font-mono text-xl font-bold tracking-tight transition-colors ${timeLeft < 300 ? "text-rose-500 animate-pulse" : "text-emerald-400"}`}
                        >
                            <Clock className="h-5 w-5" />
                            {formatTime(timeLeft)}
                        </div>

                        <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => finishChallenge()}
                            className="text-white/40 hover:text-white hover:bg-white/10 rounded-full px-4"
                        >
                            종료
                        </Button>
                    </div>
                </div>

                {/* --- 2. 문제 리스트 (Accordion Cards) --- */}
                <div className="space-y-6">
                    {articles.map((article, index) => {
                        const isActive = index === currentStep;
                        const isCompleted = index < currentStep;
                        const isLocked = index > currentStep;
                        const isReady = !!preloadedQuizzes[index];

                        return (
                            <div
                                key={index}
                                className={`relative group transition-all duration-500 ${isActive ? "scale-[1.01]" : "opacity-80 hover:opacity-100"}`}
                            >
                                {/* 활성 상태일 때 배경 글로우 효과 */}
                                {isActive && (
                                    <div className="absolute inset-0 bg-indigo-500/20 blur-xl rounded-[2rem] -z-10" />
                                )}

                                <Card
                                    className={`border-none overflow-hidden transition-all duration-300 rounded-[2rem] 
                  ${isActive ? "bg-[#1a1a1a]/90 ring-1 ring-indigo-500/50 shadow-2xl" : "bg-[#111]/60 hover:bg-[#1a1a1a]/80"}`}
                                >
                                    {/* 헤더 영역 (클릭 가능한 요약) */}
                                    <div
                                        className={`p-6 md:p-8 flex items-center gap-6 cursor-pointer select-none transition-colors
                       ${isLocked ? "cursor-not-allowed opacity-50" : ""}
                    `}
                                        onClick={() =>
                                            isActive &&
                                            !quizData &&
                                            openQuiz(index)
                                        }
                                    >
                                        {/* 상태 아이콘 (좌측 원형) */}
                                        <div
                                            className={`h-12 w-12 rounded-2xl flex items-center justify-center font-bold text-lg flex-shrink-0 transition-all shadow-inner
                      ${
                          isCompleted
                              ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                              : isActive
                                ? "bg-indigo-500 text-white shadow-[0_0_20px_rgba(99,102,241,0.5)]"
                                : "bg-white/5 text-white/20 border border-white/5"
                      }`}
                                        >
                                            {isCompleted ? (
                                                <CheckCircle2 className="h-6 w-6" />
                                            ) : (
                                                index + 1
                                            )}
                                        </div>

                                        {/* 제목 및 메타정보 */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex items-center gap-3 mb-2">
                                                <Badge
                                                    variant="outline"
                                                    className="border-white/10 text-indigo-300 bg-indigo-500/10 rounded-md px-2 py-0.5 text-xs"
                                                >
                                                    {article.sourceName}
                                                </Badge>
                                                {isReady &&
                                                    !isCompleted &&
                                                    !isActive && (
                                                        <span className="text-xs text-emerald-400/80 flex items-center gap-1">
                                                            <CheckCircle2 className="h-3 w-3" />{" "}
                                                            Ready
                                                        </span>
                                                    )}
                                            </div>
                                            <h3
                                                className={`text-xl md:text-2xl font-bold truncate transition-colors ${isCompleted ? "text-white/40 line-through decoration-white/20" : "text-white/90"}`}
                                            >
                                                {article.koreanTitle ||
                                                    article.title}
                                            </h3>
                                        </div>

                                        {/* 우측 액션 아이콘 */}
                                        <div className="text-white/20">
                                            {isLocked ? (
                                                <Lock className="h-6 w-6" />
                                            ) : isActive && !quizData ? (
                                                isReady ? (
                                                    <PlayCircle className="h-8 w-8 text-indigo-400 animate-pulse hover:text-indigo-300 hover:scale-110 transition-all" />
                                                ) : (
                                                    <Loader2 className="h-6 w-6 animate-spin" />
                                                )
                                            ) : null}
                                        </div>
                                    </div>

                                    {/* --- 3. 확장된 문제 풀이 영역 --- */}
                                    {isActive &&
                                        quizData &&
                                        !quizData.loading && (
                                            <div className="animate-in slide-in-from-top-4 fade-in duration-500 border-t border-white/10">
                                                <CardContent className="p-6 md:p-8 bg-[#0a0a0a]/50">
                                                    {/* 지문 읽기 영역 (가독성을 위해 밝은 종이 테마 유지) */}
                                                    <div className="relative rounded-xl overflow-hidden mb-10 shadow-xl">
                                                        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />
                                                        <div className="bg-[#fdfbf7] p-8 md:p-10 text-slate-800 font-serif text-lg leading-9 text-justify whitespace-pre-line">
                                                            {
                                                                quizData.koreanArticle
                                                            }
                                                        </div>
                                                    </div>

                                                    {/* 문제 풀이 리스트 */}
                                                    <div className="space-y-6">
                                                        <div className="flex items-center gap-2 text-white/80 font-bold text-lg mb-4">
                                                            <AlertCircle className="h-5 w-5 text-indigo-400" />
                                                            <span>
                                                                Questions
                                                            </span>
                                                        </div>

                                                        {quizData.quiz_data.multipleChoice.map(
                                                            (
                                                                q: any,
                                                                qIdx: number,
                                                            ) => (
                                                                <div
                                                                    key={qIdx}
                                                                    className="bg-white/5 border border-white/10 p-6 rounded-2xl backdrop-blur-sm"
                                                                >
                                                                    <div className="font-bold text-white/90 text-lg mb-6 flex gap-3">
                                                                        <span className="text-indigo-400 font-mono">
                                                                            0
                                                                            {qIdx +
                                                                                1}
                                                                            .
                                                                        </span>
                                                                        {
                                                                            q.question
                                                                        }
                                                                    </div>

                                                                    <div className="space-y-3">
                                                                        {q.options.map(
                                                                            (
                                                                                opt: string,
                                                                                oIdx: number,
                                                                            ) => {
                                                                                const isSelected =
                                                                                    selectedAnswers[
                                                                                        qIdx
                                                                                    ] ===
                                                                                    oIdx;
                                                                                return (
                                                                                    <div
                                                                                        key={
                                                                                            oIdx
                                                                                        }
                                                                                        onClick={() => {
                                                                                            const newAns =
                                                                                                [
                                                                                                    ...selectedAnswers,
                                                                                                ];
                                                                                            newAns[
                                                                                                qIdx
                                                                                            ] =
                                                                                                oIdx;
                                                                                            setSelectedAnswers(
                                                                                                newAns,
                                                                                            );
                                                                                        }}
                                                                                        className={`flex items-start gap-4 p-4 rounded-xl cursor-pointer transition-all duration-200 border 
                                           ${
                                               isSelected
                                                   ? "bg-indigo-600/20 border-indigo-500 text-white shadow-[0_0_15px_rgba(99,102,241,0.2)]"
                                                   : "bg-white/5 border-transparent text-slate-300 hover:bg-white/10 hover:border-white/10"
                                           }`}
                                                                                    >
                                                                                        <div
                                                                                            className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold transition-colors
                                            ${isSelected ? "bg-indigo-500 text-white" : "bg-white/10 text-white/30"}`}
                                                                                        >
                                                                                            {oIdx +
                                                                                                1}
                                                                                        </div>
                                                                                        <span className="text-base font-medium">
                                                                                            {
                                                                                                opt
                                                                                            }
                                                                                        </span>
                                                                                    </div>
                                                                                );
                                                                            },
                                                                        )}
                                                                    </div>
                                                                </div>
                                                            ),
                                                        )}
                                                    </div>

                                                    {/* 섹션 제출 버튼 */}
                                                    <div className="mt-10 flex justify-end">
                                                        <Button
                                                            size="lg"
                                                            onClick={
                                                                submitSection
                                                            }
                                                            disabled={
                                                                selectedAnswers.length <
                                                                3
                                                            }
                                                            className="bg-white text-black hover:bg-indigo-50 hover:text-indigo-900 rounded-full px-8 py-6 text-lg font-bold shadow-lg transition-all hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
                                                        >
                                                            {currentStep ===
                                                            articles.length - 1
                                                                ? "최종 답안 제출"
                                                                : "다음 지문으로 >"}
                                                        </Button>
                                                    </div>
                                                </CardContent>
                                            </div>
                                        )}

                                    {/* 로딩 상태 메시지 */}
                                    {isActive && quizData?.loading && (
                                        <div className="p-12 text-center text-white/40 flex flex-col items-center animate-pulse">
                                            <Loader2 className="h-8 w-8 animate-spin mb-4 text-indigo-400" />
                                            <p className="font-medium">
                                                AI가 실전 문제를 출제하고
                                                있습니다...
                                            </p>
                                        </div>
                                    )}
                                </Card>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
