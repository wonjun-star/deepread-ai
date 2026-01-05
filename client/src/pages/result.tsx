import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Trophy,
  Clock,
  Target,
  BarChart,
  Home,
  Share2,
  Sparkles,
} from "lucide-react";

export default function ResultPage() {
  const [, setLocation] = useLocation();
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    const stored = localStorage.getItem("challengeResult");
    if (!stored) {
      setLocation("/");
      return;
    }
    setResult(JSON.parse(stored));
  }, [setLocation]);

  if (!result) return null;

  // 독해력 등급 계산기
  const calculateTier = (score: number, total: number, timeLeft: number) => {
    const accuracy = (score / total) * 100;
    const timeUsed = 1800 - timeLeft;
    const timeBonus = accuracy >= 80 ? Math.max(0, (1800 - timeUsed) / 30) : 0;
    const finalScore = accuracy + timeBonus;

    if (finalScore >= 110)
      return {
        tier: "1등급",
        sub: "상위 1%",
        color: "text-amber-300",
        bg: "bg-amber-500/20",
        border: "border-amber-500/50",
        desc: "원어민 수준의 놀라운 독해력입니다!",
      };
    if (finalScore >= 95)
      return {
        tier: "1등급",
        sub: "상위 4%",
        color: "text-purple-300",
        bg: "bg-purple-500/20",
        border: "border-purple-500/50",
        desc: "매우 논리적이고 빠른 독해 실력을 가졌습니다.",
      };
    if (finalScore >= 80)
      return {
        tier: "2등급",
        sub: "상위 11%",
        color: "text-emerald-300",
        bg: "bg-emerald-500/20",
        border: "border-emerald-500/50",
        desc: "대부분의 지문을 정확하게 파악했습니다.",
      };
    if (finalScore >= 65)
      return {
        tier: "3등급",
        sub: "상위 23%",
        color: "text-blue-300",
        bg: "bg-blue-500/20",
        border: "border-blue-500/50",
        desc: "준수한 실력이지만 복잡한 추론 연습이 필요합니다.",
      };
    return {
      tier: "4등급 이하",
      sub: "노력 요함",
      color: "text-slate-400",
      bg: "bg-slate-500/20",
      border: "border-slate-500/50",
      desc: "어휘력과 문장 구조 파악 연습이 더 필요합니다.",
    };
  };

  const analysis = calculateTier(
    result.score,
    result.totalQuestions,
    result.timeLeft,
  );

  const timeUsedFormatted = `${Math.floor((1800 - result.timeLeft) / 60)}분 ${(1800 - result.timeLeft) % 60}초`;
  const accuracy = Math.round((result.score / result.totalQuestions) * 100);

  return (
    <div className="relative min-h-screen w-full flex items-center justify-center overflow-hidden bg-[#020205] font-sans selection:bg-amber-500/30">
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
      `}</style>

      {/* 배경 레이어 */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[20%] w-[50vw] h-[50vw] bg-purple-900/30 rounded-full mix-blend-screen filter blur-[100px] animate-blob" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] bg-amber-900/20 rounded-full mix-blend-screen filter blur-[100px] animation-delay-2000 animate-blob" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.15] brightness-100 contrast-150 mix-blend-overlay" />
      </div>

      <div className="relative z-10 w-full max-w-md px-6 animate-in zoom-in-95 duration-700">
        {/* 결과 카드 */}
        <div className="relative group">
          <div
            className={`absolute -inset-1 rounded-[2.5rem] blur-xl opacity-50 group-hover:opacity-75 transition duration-1000 ${analysis.bg.replace("/20", "/40")}`}
          />

          <Card className="relative border-none bg-[#111]/80 backdrop-blur-2xl shadow-2xl rounded-[2rem] overflow-hidden ring-1 ring-white/10">
            {/* 상단 헤더 영역 */}
            <div className="relative p-10 text-center pb-8 border-b border-white/5">
              <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent opacity-50" />

              <div className="relative z-10 flex flex-col items-center">
                {/* 아이콘 크기 살짝 조정 */}
                <div
                  className={`mb-6 p-4 rounded-2xl ${analysis.bg} ring-1 ${analysis.border} shadow-[0_0_30px_-5px_rgba(255,255,255,0.1)]`}
                >
                  <Trophy
                    className={`h-10 w-10 ${analysis.color} drop-shadow-lg`}
                  />
                </div>

                <h1 className="text-2xl font-bold text-white mb-2 tracking-tight">
                  Challenge Complete
                </h1>
                <p className="text-white/40 text-sm font-medium tracking-wide uppercase">
                  DeepRead Analysis Report
                </p>
              </div>
            </div>

            <CardContent className="p-8 space-y-10">
              {/* 메인 등급 표시 (수정됨) */}
              <div className="text-center space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-bold text-white/50 mb-2">
                  <Sparkles className="h-3 w-3" /> AI Estimated Tier
                </div>
                <div>
                  {/* [수정 포인트] 
                      text-6xl -> text-4xl md:text-5xl 로 축소
                      font-black -> font-extrabold 로 무게감 살짝 조절
                   */}
                  <h2
                    className={`text-4xl md:text-5xl font-extrabold tracking-tight ${analysis.color} drop-shadow-[0_0_15px_rgba(255,255,255,0.1)]`}
                  >
                    {analysis.tier}
                  </h2>
                  <p
                    className={`text-lg font-medium ${analysis.color} opacity-80 mt-2`}
                  >
                    {analysis.sub}
                  </p>
                </div>
                <p className="text-sm text-slate-400 leading-relaxed max-w-[280px] mx-auto pt-4 border-t border-white/5 mt-4">
                  {analysis.desc}
                </p>
              </div>

              {/* 스탯 그리드 */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-4 bg-white/5 rounded-2xl border border-white/5 flex flex-col items-center justify-center gap-2 hover:bg-white/10 transition-colors">
                  <Target className="h-5 w-5 text-rose-400" />
                  <div className="font-bold text-xl text-white">
                    {result.score}
                    <span className="text-sm text-white/40 font-normal">
                      /{result.totalQuestions}
                    </span>
                  </div>
                  <div className="text-[10px] font-bold text-white/30 uppercase tracking-wider">
                    Correct
                  </div>
                </div>

                <div className="p-4 bg-white/5 rounded-2xl border border-white/5 flex flex-col items-center justify-center gap-2 hover:bg-white/10 transition-colors">
                  <BarChart className="h-5 w-5 text-blue-400" />
                  <div className="font-bold text-xl text-white">
                    {accuracy}%
                  </div>
                  <div className="text-[10px] font-bold text-white/30 uppercase tracking-wider">
                    Accuracy
                  </div>
                </div>

                <div className="p-4 bg-white/5 rounded-2xl border border-white/5 flex flex-col items-center justify-center gap-2 hover:bg-white/10 transition-colors">
                  <Clock className="h-5 w-5 text-emerald-400" />
                  <div className="font-bold text-lg text-white leading-tight">
                    {timeUsedFormatted}
                  </div>
                  <div className="text-[10px] font-bold text-white/30 uppercase tracking-wider">
                    Time
                  </div>
                </div>
              </div>

              {/* 하단 버튼 */}
              <div className="flex flex-col gap-3 pt-4">
                <Button
                  className="h-14 w-full rounded-2xl text-lg font-bold bg-white text-black hover:bg-white/90 shadow-lg hover:scale-[1.02] transition-all"
                  onClick={() => setLocation("/")}
                >
                  <Home className="mr-2 h-5 w-5" /> 홈으로 돌아가기
                </Button>
                <Button
                  variant="ghost"
                  className="h-12 w-full rounded-2xl text-white/40 hover:text-white hover:bg-white/5 transition-colors"
                >
                  <Share2 className="mr-2 h-4 w-4" /> 결과 공유하기
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
