import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, BookOpen } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Home() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [loadingCategory, setLoadingCategory] = useState<string | null>(null);

  const startTest = async (category: string) => {
    try {
      setLoadingCategory(category);
      const res = await fetch("/api/headlines", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ category }),
      });
      const articles = await res.json();
      if (!articles || articles.length === 0) throw new Error("No articles");
      localStorage.setItem("challengeArticles", JSON.stringify(articles));
      setLocation("/challenge");
    } catch (error) {
      toast({
        title: "오류",
        description: "Failed to load articles.",
        variant: "destructive",
      });
    } finally {
      setLoadingCategory(null);
    }
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-[#020205] font-sans selection:bg-white/20">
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
        .animate-blob-slow {
          animation: blob 15s infinite alternate cubic-bezier(0.4, 0, 0.2, 1);
          animation-delay: 5s;
        }
      `}</style>

      {/* --- 배경 레이어 (기존 유지) --- */}
      <div className="fixed inset-0 z-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[60vw] h-[60vw] bg-indigo-700/20 rounded-full mix-blend-screen filter blur-[120px] animate-blob" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60vw] h-[60vw] bg-blue-700/20 rounded-full mix-blend-screen filter blur-[120px] animate-blob-delayed" />
        <div className="absolute top-[20%] left-[20%] w-[50vw] h-[50vw] bg-violet-700/15 rounded-full mix-blend-screen filter blur-[120px] animate-blob-slow" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.15] brightness-100 contrast-150 mix-blend-overlay" />
      </div>

      {/* --- 전경 --- */}
      <div className="relative z-10 flex min-h-screen flex-col items-center justify-center p-6">
        <div className="w-full max-w-5xl space-y-32 animate-in fade-in zoom-in-95 duration-1200 ease-out">
          {/* --- 타이틀 영역 --- */}
          <div className="text-center space-y-6">
            <div className="space-y-3">
              <h1 className="text-5xl md:text-6xl font-bold tracking-tight text-white drop-shadow-sm font-sans">
                DeepRead
              </h1>
              <p className="text-sm md:text-base font-medium text-white/50 tracking-[0.2em] uppercase">
                Reclaim your focus.
              </p>
            </div>
          </div>

          <Card className="border-none bg-transparent shadow-none">
            <CardContent className="p-0">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                <CategoryBtn
                  label="Tech"
                  subLabel="Intelligence"
                  emoji="🧠"
                  gradient="from-pink-500/20 to-rose-500/20"
                  loading={loadingCategory === "technology"}
                  onClick={() => startTest("technology")}
                />
                <CategoryBtn
                  label="Economy"
                  subLabel="Finance"
                  emoji="💸"
                  gradient="from-emerald-500/20 to-teal-500/20"
                  loading={loadingCategory === "economy"}
                  onClick={() => startTest("economy")}
                />
                <CategoryBtn
                  label="Science"
                  subLabel="Discovery"
                  emoji="🧬"
                  gradient="from-purple-500/20 to-indigo-500/20"
                  loading={loadingCategory === "science"}
                  onClick={() => startTest("science")}
                />
                <CategoryBtn
                  label="World"
                  subLabel="Global"
                  emoji="🌏"
                  gradient="from-blue-500/20 to-cyan-500/20"
                  loading={loadingCategory === "society"}
                  onClick={() => startTest("society")}
                />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function CategoryBtn({
  label,
  subLabel,
  emoji,
  gradient,
  loading,
  onClick,
}: any) {
  return (
    <Button
      variant="ghost"
      className="group relative h-80 w-full flex-col justify-between rounded-[2.5rem] p-8 overflow-hidden transition-all duration-700 hover:-translate-y-1 hover:shadow-[0_10px_40px_-10px_rgba(255,255,255,0.1)]"
      onClick={onClick}
      disabled={loading}
    >
      <div className="absolute inset-0 bg-white/[0.02] backdrop-blur-2xl border border-white/[0.08] group-hover:bg-white/[0.05] transition-colors duration-500 rounded-[2.5rem]" />
      <div
        className={`absolute inset-0 bg-gradient-to-b ${gradient} opacity-0 group-hover:opacity-30 transition-opacity duration-1000 blur-3xl rounded-[2.5rem] mix-blend-screen`}
      />

      {loading ? (
        <div className="flex flex-col items-center justify-center h-full gap-4 relative z-10 w-full">
          <Loader2 className="h-6 w-6 animate-spin text-white/40" />
        </div>
      ) : (
        <>
          <div className="relative z-10 flex-1 flex items-start justify-start w-full pt-2">
            {/* 컨테이너 크기 확대: h-20 w-20 -> h-24 w-24 */}
            <div
              className="relative flex h-24 w-24 items-center justify-center rounded-2xl 
               bg-gradient-to-br from-white/10 to-white/[0.02]
               border border-white/10
               shadow-[inset_0_0_15px_rgba(255,255,255,0.05)]
               backdrop-blur-xl
               group-hover:scale-105 transition-transform duration-500 origin-center"
            >
              {/* 이모지 텍스트 크기 확대: text-5xl -> text-6xl */}
              <span className="text-6xl transition-all duration-700 filter drop-shadow-lg grayscale-[50%] opacity-80 group-hover:grayscale-0 group-hover:opacity-100 group-hover:scale-110">
                {emoji}
              </span>
            </div>
          </div>

          <div className="relative z-10 w-full text-left">
            <p className="text-[0.65rem] font-bold text-white/30 uppercase tracking-[0.2em] mb-2 group-hover:text-white/50 transition-colors">
              {subLabel}
            </p>
            <h3 className="text-2xl font-bold text-white/90 tracking-tight group-hover:text-white transition-colors">
              {label}
            </h3>
          </div>
        </>
      )}
    </Button>
  );
}
