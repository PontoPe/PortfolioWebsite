"use client";
import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Github, Linkedin, Mail, MapPin, Phone,
  Download, Clock, ArrowRight, Instagram,
  Globe, Lock, LockOpen, Scale,
} from "lucide-react";

export const sleep = async (ms: number): Promise<void> => {
  return new Promise((resolve) => setTimeout(resolve, ms));
};

const ScrambleText = ({ text, className }: { text: string, className?: string }) => {
  const [displayText, setDisplayText] = useState(text);
  const [isVisible, setIsVisible] = useState(false);
  const chars = "!@#$%^&*()_+-=[]{}|;':\",./<>?ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

  useEffect(() => {
    let interval: NodeJS.Timeout;

    // deferred so we don't setState during render
    const startDelay = setTimeout(() => {
        const randomStart = text.split("").map((char) => {
            if (char === " ") return " ";
            return chars[Math.floor(Math.random() * chars.length)];
        }).join("");

        setDisplayText(randomStart);
        setIsVisible(true);

        let iteration = 0;

        setTimeout(() => {
            interval = setInterval(() => {
                setDisplayText(() =>
                    text.split("").map((letter, index) => {
                        if (letter === " ") return " ";
                        if (index < iteration) return text[index];
                        return chars[Math.floor(Math.random() * chars.length)];
                    }).join("")
                );

                if (iteration >= text.length) clearInterval(interval);
                iteration += 1 / 3; // lower fraction = slower text resolve
            }, 30);
        }, 500);

    }, 0);

    return () => {
        clearInterval(interval);
        clearTimeout(startDelay);
    };
  }, [text]);

  return (
    // The invisible sizer reserves the FINAL text's exact box (width + line count).
    // The animated layer is absolutely positioned inside it and clipped, so the
    // random glyphs cannot shift the layout.
    // TODO: Split intentionally multi-line values into separate ScrambleText
    // instances so each animated line keeps an independent clipping boundary.
    <span className={`${className} relative inline-block align-baseline whitespace-pre`}>
      <span className="opacity-0">{text}</span>
      <span
        aria-hidden="true"
        className={`absolute overflow-hidden whitespace-nowrap transition-opacity duration-100 ${isVisible ? 'opacity-100' : 'opacity-0'}`}
        // Clip window is padded out (and offset back) so bold glyph side-bearings
        // and descenders aren't shaved at the extremities - text still aligns to sizer.
        style={{
          top: '-0.15em',
          left: '-0.12em',
          width: 'calc(100% + 0.24em)',
          height: 'calc(100% + 0.4em)',
          padding: '0.15em 0.12em',
          boxSizing: 'border-box',
        }}
      >
        {displayText}
      </span>
    </span>
  );
};

const IndexLink = ({
    id,
    label,
    activeSection,
    onClick
}: {
    id: string,
    label: string,
    activeSection: string,
    onClick: (id: string) => void
}) => {
    const isActive = activeSection === id;
    return (
      <a
        href={`#${id}`}
        onClick={() => onClick(id)}
        className={`flex items-center gap-3 transition-all duration-300
          ${isActive
            ? "text-white -ml-4 font-bold"
            : "text-[#555] hover:text-white hover:translate-x-2"
          }`}
      >
        <span className={`w-1.5 h-1.5 bg-white rounded-full transition-opacity duration-300 ${isActive ? "opacity-100" : "opacity-0 w-0"}`}></span>
        {label}
      </a>
    );
};

const ProjectCard = ({
    title,
    subtitle,
    status,
    slug,
    children
}: {
    title: string,
    subtitle?: string,
    status?: string,
    slug: string,
    children: React.ReactNode
}) => (
  <Link
    href={`/work/${slug}`}
    className="group relative flex flex-col bg-[#181818] border border-white/10 hover:border-white/30 transition-all duration-300 cursor-pointer"
  >
    <div className="flex items-center justify-between p-6 border-b border-white/5 bg-[#181818] z-10">
        <h3 className="text-white font-bold font-mono text-xl tracking-wide">{title}</h3>
        <ArrowRight className="w-6 h-6 text-[#666] group-hover:text-white group-hover:-rotate-45 transition-all duration-300" />
    </div>

    <div className="aspect-video w-full bg-[#111] overflow-hidden relative">
        {status && (
            <div className="absolute top-6 right-6 z-20">
                <span className={`inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest backdrop-blur border px-3 py-1.5 rounded-sm ${
                  status === "Live"
                    ? "bg-emerald-950/80 text-emerald-300 border-emerald-400/40 shadow-[0_0_20px_rgba(52,211,153,0.14)]"
                    : status === "Online"
                      ? "bg-cyan-950/80 text-cyan-300 border-cyan-400/40 shadow-[0_0_20px_rgba(34,211,238,0.14)]"
                      : "bg-black/70 text-[#bbb] border-white/20"
                }`}>
                    {(status === "Live" || status === "Online") && (
                      <span className={`h-1.5 w-1.5 rounded-full ${status === "Live" ? "bg-emerald-300" : "bg-cyan-300"} animate-pulse`} />
                    )}
                    {status === "MIT License" && <Scale className="h-3.5 w-3.5" aria-hidden="true" />}
                    {status}
                </span>
            </div>
        )}
        <div className="w-full h-full group-hover:scale-105 transition-transform duration-700 grayscale group-hover:grayscale-0 relative">
            {children}
        </div>
    </div>

    {subtitle && (
        <div className="p-6 border-t border-white/5 bg-[#181818]">
            <p className="text-base text-[#888] font-mono leading-relaxed">{subtitle}</p>
        </div>
    )}
  </Link>
);

const TechCard = ({ name, percent, icon }: { name: string, percent: string, icon: string }) => (
    <div className="aspect-16/10 bg-[#181818] border border-white/5 p-5 flex flex-col justify-between relative hover:border-white/20 transition-colors group cursor-default">
       <span className="text-sm text-[#888] font-mono group-hover:text-white transition-colors">{name}</span>
       <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="relative w-12 h-12">
            <Image
                src={icon}
                alt={name}
                fill
                className="object-contain opacity-50 group-hover:opacity-100 transition-opacity duration-300"
            />
          </div>
       </div>
       <span className="text-xs text-[#444] font-mono self-end z-10">{percent}</span>
    </div>
);


type ResearchEntry = {
  severity: "critical" | "high" | "medium" | "low";
  project: string;
  issue: string;
  date: string;
  status: string;
  cve: string;
  reference?: { label: string; href: string };
};

const SEVERITY_LABEL: Record<ResearchEntry["severity"], string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
};

const SEVERITY_STYLE: Record<ResearchEntry["severity"], string> = {
  critical: "text-red-300 border-red-500/40 bg-red-950/40",
  high: "text-orange-300 border-orange-500/40 bg-orange-950/30",
  medium: "text-amber-200 border-amber-500/30 bg-amber-950/20",
  low: "text-[#9a9a9a] border-white/15 bg-white/5",
};

const ResearchRow = ({ entry }: { entry: ResearchEntry }) => (
  <div className="grid grid-cols-1 md:grid-cols-[1fr_160px] gap-3 md:gap-6 items-start border-b border-white/5 py-5 last:border-b-0">
    <div>
      <p className="font-mono text-white text-sm">{entry.project}</p>
      <p className="text-sm text-[#888] leading-relaxed mt-1">{entry.issue}</p>
      <p className="font-mono text-[10px] text-[#555] mt-2" title="Simulated identifier, no CVE assigned yet">
        {entry.cve} <span className="text-[#444]">· simulated</span>
      </p>
    </div>
    <div className="md:text-right font-mono text-xs space-y-1">
      <p className="text-[#bbb]">{entry.status}</p>
      <p className="text-[#555]">{entry.date}</p>
      {entry.reference ? (
        <a
          href={entry.reference.href}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-block text-[#7fd4a8] hover:text-white transition-colors break-all"
        >
          {entry.reference.label}
        </a>
      ) : (
        <p className="text-[#444]">private disclosure</p>
      )}
    </div>
  </div>
);


import { virtualFS } from '../lib/virtualFS';
import DebugPanel from '../components/DebugPanel';
type DirNode = { type: 'dir'; children: Record<string, DirNode | FileNode>; };
type FileNode = { type: 'file'; content: string; };
type FSNode = DirNode | FileNode;
type PathArr = string[];
function getNode(pathArr: PathArr, fs: typeof virtualFS): FSNode | null {
  let node: FSNode = fs['/'] as FSNode;
  for (const part of pathArr) {
    if (node.type !== 'dir' || !(part in node.children)) return null;
    node = node.children[part];
  }
  return node;
}
function getPathString(pathArr: PathArr): string {
  const base = 'guest@PTP-SV';
  const path = pathArr.join('/');
  return `${base}/${path ? path : ''}`;
}
const fsHelpText = [
  'Available commands:',
  '  ls         - List files',
  '  cd <dir>   - Change directory',
  '  cat <file> - Show file contents',
  '  help       - Show this help',
  '  clear      - Clear terminal',
  '',
  'You can also use: blog, youtube, twitch, mimiza, ...',
];

const TerminalSection = () => {
    const router = useRouter();
    const [input, setInput] = useState("");
    const [history, setHistory] = useState<string[]>([
        "PontoPe OS [Version 1.0.0]",
        "(c) Pedro Martins. All rights reserved.",
        "Type 'help' to see available commands."
    ]);
    const [cwd, setCwd] = useState<PathArr>([]);
    const inputRef = useRef<HTMLInputElement>(null);
    const terminalRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (terminalRef.current) {
            terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
        }
    }, [history]);

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
        if (e.key === 'Tab') {
            e.preventDefault();
            const args = input.split(/\s+/);
            if (args.length > 1) {
                const partial = args[args.length - 1];
                const node = getNode(cwd, virtualFS);
                if (node && node.type === 'dir') {
                    const candidates = Object.keys(node.children).filter(name => name.startsWith(partial));
                    if (candidates.length === 1) {
                        const newArgs = [...args];
                        newArgs[newArgs.length - 1] = candidates[0];
                        setInput(newArgs.join(' '));
                    }
                }
            } else if (args.length === 1 && args[0].length > 0) {
                 const commands = ['ls', 'cd', 'cat', 'help', 'clear', 'blog', 'youtube', 'twitch', 'mimiza', 'secret', 'SUPERFROG'];
                 const partial = args[0];
                 const candidates = commands.filter(c => c.startsWith(partial));
                 if (candidates.length === 1) {
                     setInput(candidates[0] + ' ');
                 }
            }
        } else if (e.key === 'Enter') {
            const rawInput = input;
            const command = input.trim();
            const parts = command.split(/\s+/);
            const cmd = parts[0]?.toLowerCase();
            const args = parts.slice(1);

            const newHistory = [...history, `${getPathString(cwd)} $ ${rawInput}`];

            const node = getNode(cwd, virtualFS);
            if (cmd === 'ls') {
                if (!node || node.type !== 'dir') newHistory.push('Not a directory.');
                else {
                    const showAll = args.includes('-a');
                    const files = Object.keys(node.children).filter(name => showAll || !name.startsWith('.'));
                    newHistory.push(files.join('  '));
                }
            } else if (cmd === 'cd') {
                if (!args[0]) newHistory.push('Usage: cd <dir>');
                else {
                    const target = args[0].endsWith('/') ? args[0].slice(0, -1) : args[0];
                    if (target === '..' || target === '../') {
                         if (cwd.length > 0) setCwd(cwd.slice(0, -1));
                    } else if (target === '.') {
                    } else if (node && node.type === 'dir' && node.children[target] && node.children[target].type === 'dir') {
                        setCwd([...cwd, target]);
                    } else {
                        newHistory.push('No such directory.');
                    }
                }
            } else if (cmd === 'cat') {
                if (!args[0]) newHistory.push('Usage: cat <file>');
                else if (node && node.type === 'dir' && node.children[args[0]] && node.children[args[0]].type === 'file') {
                    newHistory.push((node.children[args[0]] as FileNode).content);
                } else newHistory.push('No such file.');
            } else if (cmd === 'help' || cmd === '?') {
                newHistory.push(...fsHelpText);
            } else if (cmd === 'clear') {
                setHistory([]);
                setInput("");
                return;
            } else if (cmd === 'blog') {
                newHistory.push("Redirecting to /blog...");
                router.push('/blog');
            } else if (cmd === 'youtube') {
                newHistory.push("Opening YouTube channel...");
                window.open('https://youtube.com/@pontopepe', '_blank');
            } else if (cmd === 'twitch') {
                newHistory.push("Opening Twitch.tv...");
                window.open('https://twitch.tv/pontope', '_blank');
            } else if (cmd === 'mimiza') {
                newHistory.push("⠀⠀⠀⠀⠀⠀⠀ ⠀⣠⣶⣶⣶⣦⠀⠀");
                newHistory.push("⠀⠀⣠⣤⣤⣄⣀⣾⣿⠟⠛⠻⢿⣷⠀");
                newHistory.push("⢰⣿⡿⠛⠙⠻⣿⣿⠁⠀⠀⠀⣶⢿⡇");
                newHistory.push("⢿⣿⣇⠀⠀⠀⠈⠏⠀⠀⠀ Love u babe");
                newHistory.push("⠀⠻⣿⣷⣦⣤⣀⠀⠀⠀⠀⣾⡿⠃⠀ ");
                newHistory.push("⠀⠀⠀⠀⠉⠉⠻⣿⣄⣴⣿⠟⠀⠀⠀ ");
                newHistory.push("⠀⠀⠀⠀⠀⠀⠀⣿⡿⠟⠁⠀⠀⠀⠀");
                sleep(2000).then(() => {
                    newHistory.push("Opening Mimiza portfolio...");
                    window.open('https://mimigraphicdesign.com', '_blank');
                });
            } else if (cmd === 'secret') {
                newHistory.push("Unlock sequence initiated...");
                window.open('https://youtube.com/watch?v=dQw4w9WgXcQ', '_blank');
            } else if (cmd === 'superfrog') {
                newHistory.push("You found the easter egg! 🐸✨");
                window.open('https://www.tramontina.com/', '_blank');
            } else if (cmd === '') {
            } else {
                newHistory.push(`'${command}' is not recognized as an internal or external command.`);
                newHistory.push("Type 'help' for a list of commands.");
            }

            setHistory(newHistory);
            setInput("");
        }
    };

    return (
        <section className="mt-20 border-t border-white/5 pt-10 pb-20" onClick={() => inputRef.current?.focus()}>
            <div
                ref={terminalRef}
                className="w-full bg-black/50 p-6 font-mono text-sm border border-white/10 h-75 overflow-y-auto text-green-500 cursor-text custom-scrollbar"
            >
                <div className="space-y-1 mb-2">
                    {history.map((line, i) => (
                        <div key={i} className="wrap-break-word">{line}</div>
                    ))}
                </div>
                <div className="flex items-center flex-nowrap">
                    <span className="mr-2 whitespace-nowrap shrink-0">{getPathString(cwd)} $</span>
                    <input
                        ref={inputRef}
                        type="text"
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        className="bg-transparent border-none outline-none text-green-500 w-full caret-green-500"
                        spellCheck={false}
                        autoComplete="off"
                    />
                </div>
            </div>
            <p className="text-xs text-[#444] mt-2 font-mono text-center">
                * Click terminal to type. Try &apos;help&apos;.
            </p>
        </section>
    );
};

const ColorSpotter = () => {
  const [score, setScore] = useState(0);
  // default values prevent hydration mismatch - real colors set in useEffect
  const [colors, setColors] = useState({ main: "#222", diff: "#222" });
  const [diffIndex, setDiffIndex] = useState(0);
  const [shake, setShake] = useState(false);

  const generateColors = (currentScore: number) => {
    const hue = Math.floor(Math.random() * 360);
    const sat = 75 + Math.floor(Math.random() * 25);
    const light = 40 + Math.floor(Math.random() * 40);

    const difference = Math.max(2, 20 - currentScore); // minimum 2, shrinks as score climbs

    const isLighter = Math.random() > 0.5;
    const diffLight = isLighter
        ? Math.min(95, light + difference)
        : Math.max(5, light - difference);

    return {
        main: `hsl(${hue}, ${sat}%, ${light}%)`,
        diff: `hsl(${hue}, ${sat}%, ${diffLight}%)`
    };
  };

  const startRound = (reset = false) => {
    const newScore = reset ? 0 : score + 1;
    setScore(newScore);
    setColors(generateColors(newScore));
    setDiffIndex(Math.floor(Math.random() * 6));
  };

  useEffect(() => {
    // same deferred setState fix as ScrambleText
    const timer = setTimeout(() => {
        startRound(true);
    }, 0);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleClick = (index: number) => {
    if (index === diffIndex) {
        startRound();
    } else {
        setShake(true);
        setTimeout(() => setShake(false), 500);
        setScore(0);
        startRound(true);
    }
  };

  return (
    <div className={`w-full max-w-md mx-auto p-6 bg-[#111] border border-white/10 rounded-xl ${shake ? "animate-pulse border-red-500" : ""}`}>
        <div className="flex justify-between items-end mb-6 font-mono">
            <div>
                <h3 className="text-white font-bold text-xl">Color Spotter</h3>
                <p className="text-xs text-[#666] mt-1">Find the different block</p>
            </div>
            <div className="text-right">
                <span className="text-xs text-[#444] block uppercase tracking-widest">Score</span>
                <span className="text-4xl font-bold text-white">{score}</span>
            </div>
        </div>

        <div className="grid grid-cols-3 gap-3 aspect-3/2">
            {[...Array(6)].map((_, i) => (
                <div
                    key={i}
                    onClick={() => handleClick(i)}
                    style={{
                        backgroundColor: i === diffIndex ? colors.diff : colors.main,
                        boxShadow: "0 4px 6px -1px rgba(0, 0, 0, 0.3)"
                    }}
                    className="w-full h-full rounded-lg cursor-pointer hover:scale-[1.02] active:scale-95 transition-transform duration-100 ease-out"
                />
            ))}
        </div>
        <p className="text-center text-[#333] text-xs mt-6 font-mono">
            {score > 5 && score < 10 && "Getting harder..."}
            {score >= 10 && score < 15 && "Expert eyes!"}
            {score >= 15 && "Godlike vision."}
        </p>
    </div>
  );
};

const TechQuiz = () => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showScore, setShowScore] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [status, setStatus] = useState<"idle" | "correct" | "wrong">("idle");

  const questions = [
    {
      question: "Which data structure uses the LIFO (Last In, First Out) principle?",
      options: ["Queue", "Stack", "Linked List", "Hash Map"],
      answer: 1
    },
    {
      question: "In REST APIs, which HTTP method is typically idempotent?",
      options: ["POST", "PUT", "PATCH", "CONNECT"],
      answer: 1
    },
    {
      question: "In database transactions, what does the 'A' in ACID stand for?",
      options: ["Availability", "Accuracy", "Atomicity", "Authorization"],
      answer: 2
    },
    {
      question: "In machine learning, what happens when a model memorizes noise instead of learning the underlying pattern?",
      options: ["Underfitting", "Backpropagation", "Gradient Descent", "Overfitting"],
      answer: 3
    },
    {
      question: "Which of these is NOT a SOLID principle?",
      options: ["Single Responsibility", "Open/Closed", "Loop Invariance", "Dependency Inversion"],
      answer: 2
    }
  ];

  const handleAnswerClick = (index: number) => {
    if (status !== "idle") return; // ignore while feedback animation plays

    setSelectedAnswer(index);

    if (index === questions[currentQuestion].answer) {
      setStatus("correct");
      setTimeout(() => {
        const nextQuestion = currentQuestion + 1;
        if (nextQuestion < questions.length) {
          setCurrentQuestion(nextQuestion);
          setStatus("idle");
          setSelectedAnswer(null);
        } else {
          setScore(score + 1);
          setShowScore(true);
        }
      }, 800);
    } else {
      setStatus("wrong");
      setTimeout(() => {
        setStatus("idle");
        setSelectedAnswer(null);
      }, 800);
    }
  };

  const restartQuiz = () => {
    setScore(0);
    setCurrentQuestion(0);
    setShowScore(false);
    setStatus("idle");
    setSelectedAnswer(null);
  };

  return (
    <div className="w-full max-w-md mx-auto p-6 bg-[#111] border border-white/10 rounded-xl font-mono">
      {showScore ? (
        <div className="text-center py-10">
          <h3 className="text-2xl text-white font-bold mb-4">Quiz Completed!</h3>
          <p className="text-[#888] mb-8">You reached the end of the challenge.</p>
          <button
            onClick={restartQuiz}
            className="px-6 py-3 bg-white text-black font-bold uppercase tracking-widest hover:bg-gray-200 transition-colors rounded-sm"
          >
            Play Again
          </button>
        </div>
      ) : (
        <>
          <div className="flex justify-between items-center mb-6 border-b border-white/5 pb-4">
            <span className="text-xs text-[#666] uppercase tracking-widest">Question {currentQuestion + 1}/{questions.length}</span>
            <span className="text-xs text-[#444] uppercase tracking-widest">Tech Trivia</span>
          </div>

          <h3 className="text-white text-lg font-bold mb-8 min-h-15">
            {questions[currentQuestion].question}
          </h3>

          <div className="space-y-3">
            {questions[currentQuestion].options.map((option, index) => {
              let btnClass = "border-white/10 hover:bg-white/5 text-[#999]";

              if (selectedAnswer === index) {
                if (status === "correct") btnClass = "bg-green-500/20 border-green-500 text-green-500";
                if (status === "wrong") btnClass = "bg-red-500/20 border-red-500 text-red-500 animate-shake";
              }

              return (
                <button
                  key={index}
                  onClick={() => handleAnswerClick(index)}
                  className={`w-full text-left p-4 border rounded transition-all duration-200 text-sm ${btnClass}`}
                >
                  <span className="mr-3 opacity-50">{String.fromCharCode(65 + index)}.</span>
                  {option}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
};

// Scroll-triggered "access gate": each section starts sealed behind a red
// ACCESS DENIED padlock, then unlocks to a green ACCESS GRANTED lock and fades
// away as the real content fades in. Plays once per section.
const AccessReveal = ({
  children,
  label,
  hint,
  requireScroll = false,
}: {
  children: React.ReactNode;
  label?: string;
  hint?: string;
  requireScroll?: boolean;
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const played = useRef(false);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const scrollPaneRef = useRef<HTMLElement | null>(null);
  const previousScrollTopRef = useRef(0);
  const grantTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const revealTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const revealRef = useRef<(() => void) | null>(null);
  const [phase, setPhase] = useState<"locked" | "granted" | "revealed">("locked");

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const reveal = () => {
      if (played.current) return;
      played.current = true;
      observerRef.current?.disconnect();
      observerRef.current = null;

      if (reducedMotion) {
        setPhase("revealed");
        return;
      }

      if (grantTimerRef.current) clearTimeout(grantTimerRef.current);
      if (revealTimerRef.current) clearTimeout(revealTimerRef.current);
      grantTimerRef.current = setTimeout(() => setPhase("granted"), 350);
      revealTimerRef.current = setTimeout(() => setPhase("revealed"), 900);
    };

    revealRef.current = reveal;

    const startObserving = () => {
      if (observerRef.current || played.current) return;
      observerRef.current = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) reveal();
        },
        { rootMargin: "-20% 0px -30% 0px", threshold: 0 }
      );
      observerRef.current.observe(el);
    };

    const waitForDownwardScroll = () => {
      if (!scrollPaneRef.current) return;
      const nextScrollTop = scrollPaneRef.current.scrollTop;

      if (nextScrollTop > previousScrollTopRef.current) {
        scrollPaneRef.current.removeEventListener("scroll", waitForDownwardScroll);
        scrollPaneRef.current = null;
        startObserving();
      }

      previousScrollTopRef.current = nextScrollTop;
    };

    if (requireScroll) {
      scrollPaneRef.current = el.closest<HTMLElement>("[data-portfolio-scroll]");
      if (scrollPaneRef.current) {
        previousScrollTopRef.current = scrollPaneRef.current.scrollTop;
        scrollPaneRef.current.addEventListener("scroll", waitForDownwardScroll, { passive: true });
      } else {
        startObserving();
      }
    } else {
      startObserving();
    }

    return () => {
      observerRef.current?.disconnect();
      observerRef.current = null;
      if (scrollPaneRef.current) {
        scrollPaneRef.current.removeEventListener("scroll", waitForDownwardScroll);
      }
      scrollPaneRef.current = null;
      if (grantTimerRef.current) {
        clearTimeout(grantTimerRef.current);
        grantTimerRef.current = undefined;
      }
      if (revealTimerRef.current) {
        clearTimeout(revealTimerRef.current);
        revealTimerRef.current = undefined;
      }
      revealRef.current = null;
      previousScrollTopRef.current = 0;
    };
  }, [requireScroll]);

  const granted = phase === "granted" || phase === "revealed";

  const handleUnlock = () => {
    revealRef.current?.();
  };

  return (
    <div ref={ref} className="relative">
      <div className={`transition-opacity duration-500 ease-out ${phase === "revealed" ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}`}>
        {children}
      </div>

      {phase !== "revealed" && (
        <div
          role="button"
          tabIndex={0}
          aria-label="Unlock content"
          onClick={handleUnlock}
          onKeyDown={(event) => {
            if (event.key === "Enter" || event.key === " ") {
              event.preventDefault();
              handleUnlock();
            }
          }}
          className={`absolute inset-0 z-30 cursor-pointer bg-[#1F1F1F] transition-opacity duration-500 ease-out ${granted ? "opacity-0" : "opacity-100"}`}
        >
          <div className="sticky top-1/2 -translate-y-1/2 flex flex-col items-center justify-center gap-5 px-6">
            <div className={`relative transition-transform duration-500 ${granted ? "scale-110" : "scale-100"}`}>
              <div className={`absolute inset-0 -m-6 rounded-full blur-2xl transition-colors duration-500 ${granted ? "bg-green-500/20" : "bg-red-500/15"}`} />
              {granted ? (
                <LockOpen className="relative w-16 h-16 md:w-20 md:h-20 text-green-400" strokeWidth={1.5} />
              ) : (
                <Lock className="relative w-16 h-16 md:w-20 md:h-20 text-red-500 animate-pulse" strokeWidth={1.5} />
              )}
            </div>
            <div className="flex flex-col items-center gap-1.5 font-mono">
              <span className={`text-sm md:text-base font-bold uppercase tracking-[0.35em] transition-colors duration-300 ${granted ? "text-green-400" : "text-red-500"}`}>
                {granted ? "Access Granted" : "Access Denied"}
              </span>
              {label && <span className="text-[10px] uppercase tracking-[0.3em] text-[#555]">{label}</span>}
              {hint && (
                <span className={`mt-3 text-[11px] uppercase tracking-[0.25em] text-[#777] animate-pulse transition-opacity duration-300 ${granted ? "opacity-0" : "opacity-100"}`}>
                  {hint}
                </span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default function Home() {
  const [time, setTime] = useState("");
  const [activeSection, setActiveSection] = useState("hero");
  const [matrixMode, setMatrixMode] = useState(false);
  const [bsodPhase, setBsodPhase] = useState<'idle' | 'bsod' | 'glitch' | 'black' | 'reboot' | 'done'>('idle');
  const konamiRef = useRef(0);
  const bsodActiveRef = useRef(false);
  const matrixModeRef = useRef(false);
  const [enteringMatrix, setEnteringMatrix] = useState(true);

  const lines = Array.from({ length: 315 }, (_, i) => i + 1);

  const stackData = [
    { name: "Python", percent: "", icon: "/stack/python.png" },
    { name: "Go", percent: "", icon: "/stack/go.png" },
    { name: "React", percent: "", icon: "/stack/react.png" },
    { name: "Docker", percent: "", icon: "/stack/docker.png" },
    { name: "FastAPI", percent: "", icon: "/stack/fastapi.png" },
    { name: "SQL", percent: "", icon: "/stack/sql.png" },
    { name: "AWS", percent: "", icon: "/stack/aws.png" },
    { name: "Github", percent: "", icon: "/stack/github.png" },
    { name: "Java", percent: "", icon: "/stack/java.png" },
    { name: "OpenCV", percent: "", icon: "/stack/opencv.png" },
    { name: "Slack", percent: "", icon: "/stack/slack.png" },
    { name: "Terraform", percent: "", icon: "/stack/terraform.png" },
  ];

  const researchData: ResearchEntry[] = [
    {
      severity: "critical",
      project: "i-educar",
      issue: "Unauthenticated SSRF and unauthorized overwrite of any student's photo.",
      date: "Nov 2026",
      status: "In triage",
      cve: "CVE-2026-SIM-01",
      reference: { label: "GHSA-856q-h6hv-rfm8", href: "https://github.com/portabilis/i-educar/security/advisories/GHSA-856q-h6hv-rfm8" },
    },
    {
      severity: "high",
      project: "i-educar",
      issue: "Missing authorization on the Educacenso route lets any authenticated user read and edit enrolment data.",
      date: "Nov 2026",
      status: "In triage",
      cve: "CVE-2026-SIM-02",
      reference: { label: "GHSA-xj6f-cv8r-99x8", href: "https://github.com/portabilis/i-educar/security/advisories/GHSA-xj6f-cv8r-99x8" },
    },
    {
      severity: "high",
      project: "HomeAssistant Tapo Control",
      issue: "Unsanitized device identifier reaches the shell and allows OS command injection on the host.",
      date: "Nov 2026",
      status: "Advisory published",
      cve: "CVE-2026-SIM-03",
      reference: { label: "GHSA-6wf8-ffp6-qqgj", href: "https://github.com/JurajNyiri/HomeAssistant-Tapo-Control/security/advisories/GHSA-6wf8-ffp6-qqgj" },
    },
    {
      severity: "high",
      project: "HomeAssistant Tapo Control",
      issue: "The same identifier builds a file path without normalization, allowing writes outside the storage directory.",
      date: "Nov 2026",
      status: "Advisory published",
      cve: "CVE-2026-SIM-04",
      reference: { label: "GHSA-6wf8-ffp6-qqgj", href: "https://github.com/JurajNyiri/HomeAssistant-Tapo-Control/security/advisories/GHSA-6wf8-ffp6-qqgj" },
    },
    {
      severity: "high",
      project: "TFLint",
      issue: "Path traversal in the plugin name allows arbitrary file write outside the plugin directory.",
      date: "Nov 2026",
      status: "In triage",
      cve: "CVE-2026-SIM-05",
      reference: { label: "GHSA-x3pw-xf4g-rxj3", href: "https://github.com/terraform-linters/tflint/security/advisories/GHSA-x3pw-xf4g-rxj3" },
    },
    {
      severity: "high",
      project: "Mapas Culturais",
      issue: "Spreadsheet cell values reach SQL without parameterization in the event importer.",
      date: "Nov 2026",
      status: "Reported, awaiting reply",
      cve: "CVE-2026-SIM-06",
    },
    {
      severity: "high",
      project: "Klar (Klar Labs)",
      issue: "Course invite codes exposed in the public catalogue let any account join another organization and read its material.",
      date: "Dec 2026",
      status: "Reported, awaiting fix",
      cve: "CVE-2026-SIM-07",
    },
    {
      severity: "high",
      project: "ANATEL · mod-sei-peticionamento",
      issue: "Signed link issued without binding to the session, with the access identifier supplied by the client.",
      date: "Nov 2026",
      status: "Found, not reported yet",
      cve: "CVE-2026-SIM-08",
    },
    {
      severity: "high",
      project: "Remote Home Assistant",
      issue: "A service call denied locally is still forwarded and executed on the remote instance with the token's privileges.",
      date: "Nov 2026",
      status: "Found, not reported yet",
      cve: "CVE-2026-SIM-09",
    },
    {
      severity: "high",
      project: "Uptime Kuma",
      issue: "Authenticated handlers read and clear another user's monitor heartbeats and statistics without an ownership check.",
      date: "Nov 2026",
      status: "Already disclosed upstream, still unfixed",
      cve: "CVE-2026-SIM-10",
    },
    {
      severity: "medium",
      project: "HACS",
      issue: "Path traversal in the integration domain field allows deleting the Home Assistant configuration directory.",
      date: "Nov 2026",
      status: "In triage",
      cve: "CVE-2026-SIM-11",
      reference: { label: "GHSA-fh9j-757j-53cc", href: "https://github.com/hacs/integration/security/advisories/GHSA-fh9j-757j-53cc" },
    },
    {
      severity: "medium",
      project: "Mapas Culturais",
      issue: "Import applies an official seal without checking the operator's permission and trusts the owner from the sheet.",
      date: "Nov 2026",
      status: "Reported, awaiting reply",
      cve: "CVE-2026-SIM-12",
    },
    {
      severity: "medium",
      project: "App Portaria (App Group)",
      issue: "Unscoped export of correspondence and notices exposed residents' data across tenant condominiums.",
      date: "Dec 2026",
      status: "Fixed by vendor · CVE requested",
      cve: "CVE-2026-SIM-13",
    },
    {
      severity: "medium",
      project: "App Portaria (App Group)",
      issue: "Four-digit PIN login with no attempt limit.",
      date: "Dec 2026",
      status: "Reported, awaiting fix",
      cve: "CVE-2026-SIM-14",
    },
    {
      severity: "medium",
      project: "Porter",
      issue: "Public sign-up fails and prints the database error to the visitor, blocking account creation.",
      date: "Dec 2026",
      status: "Reported, awaiting reply",
      cve: "CVE-2026-SIM-15",
    },
    {
      severity: "medium",
      project: "Porter",
      issue: "Public ticket form accepts cross-origin submissions without a token or rate limit.",
      date: "Dec 2026",
      status: "Reported, awaiting reply",
      cve: "CVE-2026-SIM-16",
    },
    {
      severity: "low",
      project: "Linkwarden",
      issue: "Revoked or signed-out tokens are still accepted by the payment endpoint.",
      date: "Nov 2026",
      status: "In triage",
      cve: "CVE-2026-SIM-17",
      reference: { label: "GHSA-wc25-pgxh-j3rf", href: "https://github.com/linkwarden/linkwarden/security/advisories/GHSA-wc25-pgxh-j3rf" },
    },
    {
      severity: "low",
      project: "headscale",
      issue: "An auth key cannot receive any tag, which blocks nodes from running with a restricted scope.",
      date: "Nov 2026",
      status: "In triage",
      cve: "CVE-2026-SIM-18",
      reference: { label: "GHSA-f7mg-6x7x-59cf", href: "https://github.com/juanfont/headscale/security/advisories/GHSA-f7mg-6x7x-59cf" },
    },
    {
      severity: "low",
      project: "App Portaria (App Group)",
      issue: "Package photo served unauthenticated from a guessable path.",
      date: "Dec 2026",
      status: "Reported, awaiting fix",
      cve: "CVE-2026-SIM-19",
    },
    {
      severity: "low",
      project: "App Portaria (App Group)",
      issue: "Apartment listing by block does not scope results to the condominium.",
      date: "Dec 2026",
      status: "Reported, awaiting fix",
      cve: "CVE-2026-SIM-20",
    },
  ];

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true }));
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);

    // Konami Code: ↑ ↑ ↓ ↓ ← → ← → B A
    const KONAMI = ['ArrowUp','ArrowUp','ArrowDown','ArrowDown','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','b','a'];
    // Matrix mode is session-only on purpose: every visit starts on the default
    // theme, so the Konami reveal always lands fresh. Nothing is persisted.
    localStorage.removeItem('matrixMode');

    const triggerBSOD = () => {
      if (bsodActiveRef.current) return;
      bsodActiveRef.current = true;
      setEnteringMatrix(!matrixModeRef.current);
      setBsodPhase('bsod');
      setTimeout(() => setBsodPhase('glitch'), 1500);
      setTimeout(() => setBsodPhase('black'), 2500);
      setTimeout(() => {
        setBsodPhase('reboot');
        matrixModeRef.current = !matrixModeRef.current;
        setMatrixMode(matrixModeRef.current);
      }, 3500);
      setTimeout(() => setBsodPhase('done'), 5000);
      setTimeout(() => { setBsodPhase('idle'); bsodActiveRef.current = false; }, 6000);
    };

    const handleKonami = (e: KeyboardEvent) => {
      if (e.key === KONAMI[konamiRef.current]) {
        konamiRef.current++;
        if (konamiRef.current === KONAMI.length) {
          konamiRef.current = 0;
          triggerBSOD();
        }
      } else {
        konamiRef.current = 0;
      }
    };
    window.addEventListener('keydown', handleKonami);

    // -20% top / -60% bottom shrinks the trigger zone so only the centered section is "active"
    const observerOptions = {
      root: null,
      rootMargin: "-20% 0px -60% 0px",
      threshold: 0
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          setActiveSection(entry.target.id);
        }
      });
    }, observerOptions);

    document.querySelectorAll("section[id], footer[id]").forEach((section) => {
      observer.observe(section);
    });

    return () => {
      clearInterval(interval);
      observer.disconnect();
      window.removeEventListener('keydown', handleKonami);
    };
  }, []);

  return (
    <div
      className={`h-screen w-full bg-[#181818] text-[#B1B1B1] font-mono overflow-hidden flex selection:bg-white/20 selection:text-black ${matrixMode ? 'matrix-theme' : ''}`}
      style={matrixMode ? { backgroundColor: '#0a0a0a' } : undefined}
    >

      <aside className="w-85 hidden lg:flex flex-col justify-between p-10 h-full border-r border-white/5 bg-[#181818] z-20 overflow-y-auto custom-scrollbar">
        <div className="flex flex-col gap-10">
            <div className="flex items-center gap-5">
                <div className="w-16 h-16 overflow-hidden shrink-0 flex items-center justify-center relative rounded-full">
                     <Image
                        src="/Pedro.jpg"
                        alt="profilePic"
                        fill
                        className="object-cover"
                    />
                </div>
                <div>
                    <h2 className="text-white font-bold font-mono text-lg">PontoPe</h2>
                    <p className="text-xs uppercase tracking-widest text-[#666] mt-1 font-bold"><ScrambleText text="Infrastructure &amp; Security Automation Engineer" /></p>
                </div>
            </div>

            <p className="text-base leading-relaxed text-[#999] font-mono">
                I&apos;m Pedro Martins, an infrastructure engineer who builds, hardens, and runs production systems - from AWS pipelines to a self-hosted server publishing a national journal with zero open ports.
            </p>

            <div className="flex flex-col gap-5 text-sm font-medium text-[#777]">
                <div className="flex items-center gap-4 hover:text-white transition-colors cursor-default">
                    <Clock className="w-5 h-5 shrink-0" />
                    <span>2+ years of experience</span>
                </div>
                <div className="flex items-center gap-4 hover:text-white transition-colors cursor-default">
                    <MapPin className="w-5 h-5 shrink-0" />
                    <span>Curitiba, Brazil</span>
                </div>

                <div className="flex items-start gap-4 hover:text-white transition-colors cursor-default">
                    <Globe className="w-5 h-5 shrink-0 mt-1" />
                    <span className="text-xs leading-relaxed">
                        Portuguese, English, French, Italian, Spanish
                    </span>
                </div>

                <a href="mailto:pedro.gradowski@gmail.com" className="flex items-center gap-4 hover:text-white transition-colors">
                    <Mail className="w-5 h-5 shrink-0" />
                    <span>pedro.gradowski@gmail.com</span>
                </a>
                <div className="flex items-center gap-4 hover:text-white transition-colors cursor-default">
                    <Phone className="w-5 h-5 shrink-0" />
                    <span>+55 (41) 99986-3595</span>
                </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-2">
                <a
                  href="https://github.com/PontoPe"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-between px-4 py-4 border border-white/10 rounded-sm hover:bg-white/5 hover:border-white/20 transition-colors group"
                >
                    <span className="text-xs font-bold text-white font-mono tracking-wider">GitHub</span>
                    <Github className="w-5 h-5 text-[#666] group-hover:text-white transition-colors" />
                </a>
                <a href="/Pedro-Gradowski-Martins-CV.pdf" target="_blank" rel="noopener noreferrer" className="flex items-center justify-between px-4 py-4 border border-white/10 rounded-sm hover:bg-white/5 hover:border-white/20 transition-colors group">
                    <span className="text-xs font-bold text-white font-mono tracking-wider">CV</span>
                    <Download className="w-5 h-5 text-[#666] group-hover:text-white group-hover:translate-y-0.5 transition-transform" />
                </a>
            </div>
        </div>

        <div className="flex flex-col gap-3 mt-10">
             <button onClick={() => window.open("https://calendly.com/pegradowski/30min", "_blank")} className="w-full py-4 bg-white text-black font-mono font-bold text-sm uppercase tracking-widest rounded-sm hover:bg-gray-200 transition-colors">
                Schedule a call
             </button>
             <a href="#contact">
                <button className="w-full py-4 border border-white/10 text-white font-mono font-bold text-sm uppercase tracking-widest rounded-sm hover:bg-white/5 transition-colors">
                    Work with me
                </button>
             </a>
        </div>
      </aside>

      <main className="flex-1 h-full flex flex-col relative min-w-0 bg-[#1F1F1F]">

        <header className="h-11 flex-none flex items-center justify-between px-10 border-b border-white/5 bg-[#181818] z-10 text-xs tracking-[0.2em] font-bold text-[#555]">
            <div className="flex gap-8">
                <span className="text-white cursor-pointer">pontope.info</span>
                <Link href="/blog" className="flex items-center gap-3 text-[#555] hover:text-white transition-colors cursor-pointer">pontope.blog</Link>
            </div>
            <div className="flex items-center gap-8">
                <span className="hidden sm:flex items-center gap-3 text-green-400 bg-green-900/10 px-3 py-1.5 rounded-full border border-green-900/20">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                    Open to work
                </span>
                <span className="text-white hidden md:inline opacity-50">my.local.time = {time}</span>
            </div>
        </header>

        <div data-portfolio-scroll className="flex-1 relative h-full overflow-y-auto overflow-x-clip scroll-smooth bg-[#1F1F1F]">
            <div className="min-h-full flex flex-row">

                <div className="flex-none opacity-50 w-10 py-4 hidden sm:flex flex-col items-end pr-2 border-r border-[#f8f8f81c] select-none bg-[#1F1F1F]">
                    {lines.map((num) => (
                        <span key={num} className="text-[10px] text-white leading-6 font-mono">
                            {num}
                        </span>
                    ))}
                </div>

                <div className="portfolio-content flex-1 min-w-0 pt-10 pb-16 px-5 sm:px-8 md:pr-12 w-full max-w-[95%] mx-auto">

                    <section id="hero" className="mb-12 md:mb-48 scroll-mt-32">
                        <p className="text-sm text-[#555] mb-5 font-mono">&lt;!-- Hero section --&gt;</p>
                        <h1 className="portfolio-hero-title portfolio-hero-title--long font-bold text-white font-sans leading-[0.95] md:leading-[0.9] tracking-tighter">
                            <ScrambleText text="Infrastructure &amp;" /><br/>
                            <ScrambleText text="Security Automation" /><br/>
                            <span className="text-[#5c5c5c]"><ScrambleText text="Engineer" /></span>
                        </h1>
                    </section>

                    {/* Mobile-only identity + contact - the left sidebar is hidden on small screens. */}
                    <div className="lg:hidden mb-24 flex flex-col gap-6">
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 overflow-hidden shrink-0 relative rounded-full">
                                <Image src="/Pedro.jpg" alt="Pedro Martins" fill className="object-cover" />
                            </div>
                            <div>
                                <h2 className="text-white font-bold font-mono text-lg leading-tight">PontoPe</h2>
                            </div>
                        </div>

                        <p className="text-sm leading-relaxed text-[#999] font-mono">
                            I&apos;m Pedro Martins, an infrastructure engineer who builds, hardens, and runs production systems - from AWS pipelines to a self-hosted server publishing a national journal with zero open ports.
                        </p>

                        <div className="flex flex-col gap-4 text-sm font-medium text-[#777]">
                            <div className="flex items-center gap-4">
                                <MapPin className="w-5 h-5 shrink-0" />
                                <span>Curitiba, Brazil</span>
                            </div>
                            <a href="mailto:pedro.gradowski@gmail.com" className="flex items-center gap-4 hover:text-white transition-colors break-all">
                                <Mail className="w-5 h-5 shrink-0" />
                                <span>pedro.gradowski@gmail.com</span>
                            </a>
                            <div className="flex items-center gap-4">
                                <Phone className="w-5 h-5 shrink-0" />
                                <span>+55 (41) 99986-3595</span>
                            </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3">
                            <a
                              href="https://github.com/PontoPe"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="flex items-center justify-center gap-3 py-4 border border-white/10 rounded-sm hover:bg-white/5 transition-colors"
                            >
                                <Github className="w-5 h-5" />
                                <span className="text-xs font-bold text-white uppercase tracking-widest">GitHub</span>
                            </a>
                            <button onClick={() => window.open("https://calendly.com/pegradowski/30min", "_blank")} className="w-full py-4 bg-white text-black font-mono font-bold text-sm uppercase tracking-widest rounded-sm hover:bg-gray-200 transition-colors">
                                Schedule a call
                            </button>
                            <a href="/Pedro-Gradowski-Martins-CV.pdf" download className="col-span-2 flex items-center justify-center gap-3 w-full py-4 border border-white/10 rounded-sm hover:bg-white/5 transition-colors group">
                                <span className="text-sm font-bold text-white font-mono tracking-widest">Download CV</span>
                                <Download className="w-5 h-5 text-[#666] group-hover:text-white transition-colors" />
                            </a>
                        </div>
                    </div>

                    <section id="work" className="mb-48 scroll-mt-24">
                        <AccessReveal label="Featured Work" hint="↓ Scroll or click to unlock" requireScroll>
                        <div className="flex justify-between items-end mb-10">
                            <div className="font-mono">
                                <p className="text-lg sm:text-xl text-[#888] mb-3">&lt;!-- Featured work --&gt;</p>
                                <p className="text-sm text-[#555] max-w-3xl leading-relaxed">The Hyundai and JBS client work is under NDA; public projects below link to available source or evidence. Happy to discuss the client work 1-on-1.</p>
                            </div>
            
                            
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12">
                            <ProjectCard title="TrustStack" slug="truststack" status="Applied" subtitle="A practical reference for platform and security teams: govern AWS accounts, detect and safely remediate exposure, admit only verified images, and monitor hardened Kubernetes workloads">
                                <Image src="/projects/truststack.svg" alt="TrustStack cloud security architecture" fill className="object-cover" />
                            </ProjectCard>
                          <ProjectCard title="pontosv" slug="pontosv" status="Online" subtitle="Hardened bare-metal Debian server I run solo - zero-open-port ingress for the BRASILCON journal">
                            <Image src="/projects/pontosv.png" alt="pontosv Home Server" fill className="object-cover" />
                          </ProjectCard>
                            <ProjectCard title="Revista BRASILCON" slug="brasilcon" status="Live" subtitle="Self-hosted OJS publishing platform for Brazil's consumer-law journal - officially recognized by BRASILCON">
                                <Image src="/projects/brasilcon.png" alt="Revista BRASILCON OJS Platform" fill className="object-cover object-top" />
                            </ProjectCard>
                          <ProjectCard title="Hyundai Backend" slug="hyundai" subtitle="Secure PII onboarding pipeline - least-privilege IAM, data minimization, zero exposure incidents">
                            <Image src="/projects/hyundai.png" alt="Hyundai Project" fill className="object-cover" />
                          </ProjectCard>
                            <ProjectCard title="JBS Backend" slug="jbs" subtitle="High-throughput data processing system">
                                <Image src="/projects/jbs.png" alt="JBS Project" fill className="object-cover" />
                            </ProjectCard>
                          <ProjectCard title="ZombiesWeb" slug="zombiesweb" status="Live" subtitle="Interactive CoD Zombies lore timeline and map guides">
                            <Image src="/projects/zombiesweb.png" alt="ZombiesWeb Project" fill className="object-cover" />
                          </ProjectCard>
                          <ProjectCard title="Docker Email Tracker" slug="docker-tracker" status="MIT License" subtitle="a Docker project that tracks email opens and clicks using FastAPI, Redis and PostgreSQL">
                            <Image src="/projects/docker-tracker.png" alt="Docker Email Tracker Project" fill className="object-cover" />
                          </ProjectCard>
                          <ProjectCard title="BNPL Platform" slug="fintech" subtitle="Full-stack Buy Now Pay Later microservices in Go">
                            <Image src="/projects/fintech.png" alt="FinTech BNPL Platform" fill className="object-cover" />
                          </ProjectCard>
                            <ProjectCard title="CowRec" slug="cowrec" subtitle="Computer Vision backend for livestock tracking">
                                <Image src="/projects/cow1.jpeg" alt="CowRec Project" fill className="object-cover" />
                            </ProjectCard>
                            <ProjectCard title="Clinical Chart" slug="ficha-clinica" status="In Development" subtitle="Local-first dental anamnesis - AES-256-GCM at the edge, LGPD by architecture, zero server">
                                <Image src="/projects/ficha-clinica.png" alt="Clinical Chart application" fill className="object-cover" />
                            </ProjectCard>
                        </div>
                        </AccessReveal>
                    </section>

                    <section id="about" className="mb-48 scroll-mt-24">
                        <p className="text-sm text-[#555] mb-8 font-mono">&lt;!-- About, experience &amp; capabilities --&gt;</p>
                        <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white font-sans mb-12 tracking-tight">
                            Professional <span className="text-[#555]">Profile</span>
                        </h2>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 md:gap-16 text-[#B1B1B1] leading-relaxed text-lg md:text-xl">
                            <p>
                                <span className="text-white bg-[#333] px-1 font-medium">Infrastructure Engineer</span> with 2+ years building production automation and operating Linux/AWS/containerized systems, now specializing in DevSecOps and cloud security. My approach starts with the adversarial questions: <span className="text-white underline decoration-white/30 underline-offset-4">how does this fail, and what leaks when it does?</span>
                            </p>
                            <p>
                                I came up through backend automation - securing <span className="text-white bg-[#333] px-1 font-medium">PII pipelines for enterprises like Hyundai</span> - and discovered the part I couldn&apos;t stop thinking about was protecting the systems, not just building them. Today I practice <span className="text-white font-bold">secure-by-default engineering</span>: least privilege, secrets management, hardening, and zero-open-port ingress.
                            </p>
                        </div>

                        <div className="mt-20 md:mt-28">
                            <div className="flex items-end justify-between gap-6 mb-8">
                                <div>
                                    <p className="text-xs text-[#555] mb-3 font-mono uppercase tracking-[0.22em]">Experience</p>
                                    <h3 className="text-3xl md:text-4xl font-bold text-white font-sans">Systems owned in production</h3>
                                </div>
                                <span className="hidden md:block text-xs text-[#555] uppercase tracking-widest">2024 — present</span>
                            </div>
                            <div className="space-y-0 border-t border-white/5">
                                {[
                                    { year: "2026 - present", role: "Infrastructure Engineer", company: "BRASILCON" },
                                    { year: "2025 - 2026", role: "Junior Backend Engineer", company: "Way-V" },
                                    { year: "2024", role: "Conversational AI Developer", company: "DeGOES Optimize" }
                                ].map((job) => (
                                    <div key={`${job.year}-${job.role}`} className="group grid grid-cols-1 md:grid-cols-[11rem_minmax(0,1fr)_auto] gap-2 md:gap-6 md:items-center py-8 border-b border-white/5 hover:bg-white/2 transition-colors px-4 -mx-4 cursor-default">
                                        <span className="font-mono text-sm text-[#555]">{job.year}</span>
                                        <span className="font-sans font-bold text-white text-2xl lg:text-3xl group-hover:translate-x-2 transition-transform duration-300">{job.role}</span>
                                        <span className="font-mono text-sm text-[#888]">{job.company}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="mt-20 md:mt-28">
                            <p className="text-xs text-[#555] mb-3 font-mono uppercase tracking-[0.22em]">Capabilities</p>
                            <h3 className="text-3xl md:text-4xl font-bold text-white font-sans mb-10">How I secure, ship, and operate</h3>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-10 md:gap-8">
                                <div className="border-t border-white/10 pt-7">
                                    <h4 className="text-white text-xl font-bold mb-7 font-sans">Security &amp; Infrastructure</h4>
                                    <ul className="space-y-4 text-sm text-[#888]">
                                        <li className="hover:text-white transition-colors">Linux Hardening (Debian/RHEL)</li>
                                        <li className="hover:text-white transition-colors">Least-Privilege IAM</li>
                                        <li className="hover:text-white transition-colors">Secrets Management</li>
                                        <li className="hover:text-white transition-colors">Zero-Trust Ingress</li>
                                        <li className="hover:text-white transition-colors">Firewall &amp; DNS Management</li>
                                        <li className="hover:text-white transition-colors">Incident Response &amp; Runbooks</li>
                                    </ul>
                                </div>
                                <div className="border-t border-white/10 pt-7">
                                    <h4 className="text-white text-xl font-bold mb-7 font-sans">Cloud &amp; DevOps</h4>
                                    <ul className="space-y-4 text-sm text-[#888]">
                                        <li className="hover:text-white transition-colors">AWS (S3, IAM, EC2)</li>
                                        <li className="hover:text-white transition-colors">Docker &amp; Kubernetes</li>
                                        <li className="hover:text-white transition-colors">CI/CD Pipelines</li>
                                        <li className="hover:text-white transition-colors">Terraform (IaC)</li>
                                        <li className="hover:text-white transition-colors">nginx &amp; systemd</li>
                                        <li className="hover:text-white transition-colors">Self-Hosted Production Ops</li>
                                    </ul>
                                </div>
                                <div className="border-t border-white/10 pt-7">
                                    <h4 className="text-white text-xl font-bold mb-7 font-sans">Backend &amp; Automation</h4>
                                    <ul className="space-y-4 text-sm text-[#888]">
                                        <li className="hover:text-white transition-colors">Python / FastAPI &amp; Go</li>
                                        <li className="hover:text-white transition-colors">Secure API Architecture</li>
                                        <li className="hover:text-white transition-colors">Input Validation (OWASP)</li>
                                        <li className="hover:text-white transition-colors">PII Handling &amp; Data Minimization</li>
                                        <li className="hover:text-white transition-colors">PostgreSQL / MariaDB / Redis</li>
                                        <li className="hover:text-white transition-colors">Audit Logging &amp; Traceability</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section id="research" className="mb-48 scroll-mt-24">
                        <p className="text-sm text-[#555] mb-8 font-mono">&lt;!-- Security research --&gt;</p>
                        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-6 mb-10">
                            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white font-sans tracking-tight">
                                Security <span className="text-[#555]">Research</span>
                            </h2>
                            <p className="text-sm text-[#777] font-mono leading-relaxed max-w-md">
                                Flaws I found and reported under coordinated disclosure, including the most recent ones. Identifiers below are simulated while no CVE exists - the list shows severity, state and the real public reference where there is one.
                            </p>
                        </div>
                        <div className="border-t border-white/10">
                            {(["critical", "high", "medium", "low"] as const).map((sev) => {
                                const items = researchData.filter((entry) => entry.severity === sev);
                                if (!items.length) return null;
                                return (
                                    <details key={sev} className="research-group border-b border-white/10" open={sev === "critical"}>
                                        <summary className="flex items-center gap-3 py-4">
                                            <span className={`font-mono text-[10px] uppercase tracking-widest border rounded-sm px-2 py-1 ${SEVERITY_STYLE[sev]}`}>
                                                {SEVERITY_LABEL[sev]}
                                            </span>
                                            <span className="research-count font-mono text-xs text-[#777] transition-colors">
                                                {items.length} {items.length === 1 ? "vulnerability" : "vulnerabilities"}
                                            </span>
                                        </summary>
                                        <div>
                                            {items.map((entry, index) => (
                                                <ResearchRow key={`${entry.project}-${index}`} entry={entry} />
                                            ))}
                                        </div>
                                    </details>
                                );
                            })}
                        </div>
                        <p className="text-xs text-[#555] font-mono mt-6">
                            Identifiers are simulated (CVE-2026-SIM-nn) - no CVE has been assigned yet. Where a public record exists (GHSA or CNA request) it is linked and is the real reference. Status reflects the disclosure state; entries without a reference are under private disclosure.
                        </p>
                    </section>

                    <section id="certifications" className="mb-48 scroll-mt-24">
                        <p className="text-sm text-[#555] mb-8 font-mono">&lt;!-- Current certification focus --&gt;</p>
                        <div className="border-y border-white/10 bg-black/10 px-5 sm:px-8 py-9 flex flex-col md:flex-row md:items-center gap-7 md:gap-10">
                            <span className="font-mono text-sm text-[#555] md:w-24">2026</span>
                            <div className="flex-1">
                                <h2 className="font-sans font-bold text-white text-3xl md:text-4xl">RHCSA</h2>
                                <p className="font-mono text-sm text-[#777] mt-2">Red Hat Certified System Administrator</p>
                            </div>
                            <span className="font-mono text-xs uppercase tracking-widest px-3 py-1.5 rounded-full border self-start md:self-auto text-green-400 bg-green-900/10 border-green-900/20">
                                In Progress
                            </span>
                        </div>
                        {/* TODO(portfolio): Add certifications here only after they are earned or actively in progress. */}
                    </section>

                    <section id="stack" className="mb-32 scroll-mt-24">
                        <p className="text-sm text-[#555] mb-10 font-mono">&lt;!-- My tech stack --&gt;</p>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-0 border-l border-t border-white/5">
                            {stackData.map((tech) => (
                                <TechCard
                                    key={tech.name}
                                    name={tech.name}
                                    percent={tech.percent}
                                    icon={tech.icon}
                                />
                            ))}
                        </div>
                    </section>


                    <section id="game" className="mb-48 scroll-mt-24">
                        <p className="text-sm text-[#555] mb-10 font-mono">&lt;!-- Take a break --&gt;</p>
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                            <div>
                                <h2 className="text-5xl md:text-7xl font-bold text-white font-sans mb-8 tracking-tight">
                                    Pixel <br />
                                    <span className="text-[#444]">Perfect</span>
                                </h2>
                                <p className="text-lg text-[#888] leading-relaxed max-w-md">
                                    Think you have an eye for detail? Spot the square with the slightly different color. The higher the score, the smaller the difference.
                                </p>
                            </div>
                            <div className="flex justify-center lg:justify-end">
                                <ColorSpotter />
                            </div>
                        </div>
                    </section>

                    <section id="quiz" className="mb-48 scroll-mt-24">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
                            <div className="order-2 lg:order-1 flex justify-center lg:justify-start">
                                <TechQuiz />
                            </div>
                            <div className="order-1 lg:order-2 text-right">
                                <h2 className="text-5xl md:text-7xl font-bold text-white font-sans mb-8 tracking-tight">
                                    Knowledge <br />
                                    <span className="text-[#444]">Check</span>
                                </h2>
                                <p className="text-lg text-[#888] leading-relaxed max-w-md ml-auto">
                                    Validating backend concepts and architecture patterns. Test your knowledge against these technical interview questions.
                                </p>
                            </div>
                        </div>
                    </section>

                    <section id="contact" className="mb-24 scroll-mt-24">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
                            <div>
                                <p className="text-sm text-[#555] mb-10 font-mono">&lt;!-- Get in Touch --&gt;</p>
                                <h2 className="text-5xl md:text-7xl font-bold text-white font-sans mb-8 tracking-tight">
                                    Let&apos;s Work <br />
                                    <span className="text-[#444]">Together</span>
                                </h2>
                            </div>

                            <form
                                action="https://formsubmit.co/pedro.gradowski@gmail.com"
                                method="POST"
                                className="space-y-8 pt-16"
                            >
                                <input type="hidden" name="_template" value="table" />
                                <input type="hidden" name="_captcha" value="false" />
                                <input type="hidden" name="_next" value="https://pedromartins.tech" />
                                <input type="hidden" name="_subject" value="Novo Contato do Portfólio!" />

                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="space-y-2">
                                        <label className="text-xs font-mono text-[#666] uppercase tracking-wider">First name*</label>
                                        <input type="text" name="firstName" required placeholder="Mazakine" className="w-full bg-[#181818] border border-white/5 p-4 text-white placeholder:text-[#444] focus:border-white/20 outline-none transition-colors font-mono text-sm" />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-xs font-mono text-[#666] uppercase tracking-wider">Last name*</label>
                                        <input type="text" name="lastName" required placeholder="Reed" className="w-full bg-[#181818] border border-white/5 p-4 text-white placeholder:text-[#444] focus:border-white/20 outline-none transition-colors font-mono text-sm" />
                                    </div>
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-mono text-[#666] uppercase tracking-wider">Email address*</label>
                                    <input type="email" name="email" required placeholder="example@gmail.com" className="w-full bg-[#181818] border border-white/5 p-4 text-white placeholder:text-[#444] focus:border-white/20 outline-none transition-colors font-mono text-sm" />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-mono text-[#666] uppercase tracking-wider">Subject*</label>
                                    <input type="text" name="subject" required placeholder="State your purpose" className="w-full bg-[#181818] border border-white/5 p-4 text-white placeholder:text-[#444] focus:border-white/20 outline-none transition-colors font-mono text-sm" />
                                </div>

                                <div className="space-y-2">
                                    <label className="text-xs font-mono text-[#666] uppercase tracking-wider">Message</label>
                                    <textarea name="message" required rows={6} placeholder="Write your message here" className="w-full bg-[#181818] border border-white/5 p-4 text-white placeholder:text-[#444] focus:border-white/20 outline-none transition-colors font-mono text-sm resize-none"></textarea>
                                </div>

                                <button type="submit" className="px-8 py-4 bg-white text-black font-bold font-mono text-sm uppercase tracking-widest hover:bg-[#e0e0e0] transition-colors">
                                    Send message
                                </button>
                            </form>
                        </div>
                    </section>

                    <TerminalSection />

                </div>
            </div>
        </div>

        <footer className="h-16 flex-none flex items-center justify-between px-10 border-t border-white/5 bg-[#181818] z-10 text-xs uppercase tracking-widest text-[#555]">
            <span className="font-bold text-[#777]"></span>
            <div className="flex items-center gap-8">
                <div className="flex gap-6">
                    <a href="https://github.com/PontoPe" target="_blank" rel="noopener noreferrer">
                        <Github className="w-5 h-5 hover:text-white cursor-pointer transition-colors" />
                    </a>
                    <a href="https://instagram.com/pontope.gg" target="_blank" rel="noopener noreferrer">
                        <Instagram className="w-5 h-5 hover:text-white cursor-pointer transition-colors" />
                    </a>
                    <a href="https://linkedin.com/in/pedro-g-martins" target="_blank" rel="noopener noreferrer">
                        <Linkedin className="w-5 h-5 hover:text-white cursor-pointer transition-colors" />
                    </a>
                    <a href="mailto:pedro.gradowski@gmail.com" target="_blank" rel="noopener noreferrer">
                        <Mail className="w-5 h-5 hover:text-white cursor-pointer transition-colors" />
                    </a>
                </div>
            </div>
        </footer>

      </main>

      {/* relative anchors DebugPanel, which is absolutely positioned so its height
          cannot feed back into this sidebar's layout. No overflow-y-auto either:
          a toggling scrollbar rewraps the index labels and restarts the same loop. */}
      <aside className="relative w-60 hidden xl:flex flex-col p-10 h-full border-l border-white/5 bg-[#181818] pt-32 z-20">
        <h3 className="text-white font-mono font-bold mb-10 uppercase tracking-widest">Index</h3>
        <nav className="flex flex-col gap-6 text-xs font-mono font-bold tracking-wider">
            <IndexLink id="hero" label="PontoPe" activeSection={activeSection} onClick={setActiveSection} />
            <IndexLink id="work" label="Featured Work" activeSection={activeSection} onClick={setActiveSection} />
            <IndexLink id="about" label="Professional Profile" activeSection={activeSection} onClick={setActiveSection} />
            <IndexLink id="research" label="Security Research" activeSection={activeSection} onClick={setActiveSection} />
            <IndexLink id="certifications" label="Certifications" activeSection={activeSection} onClick={setActiveSection} />
            <IndexLink id="stack" label="Tech Stack" activeSection={activeSection} onClick={setActiveSection} />
            <IndexLink id="game" label="Mini Game" activeSection={activeSection} onClick={setActiveSection} />
            <IndexLink id="quiz" label="Quiz" activeSection={activeSection} onClick={setActiveSection} />
            <div className="mt-8">
                 <IndexLink id="contact" label="Contact me" activeSection={activeSection} onClick={setActiveSection} />
            </div>
        </nav>

        {/* Live telemetry readout - fills the empty tail of the index sidebar */}
        <DebugPanel section={activeSection} theme={matrixMode ? "matrix" : "default"} />
      </aside>

      {/* BSOD Overlay - Konami Code Easter Egg */}
      {bsodPhase !== 'idle' && (
        <div className="fixed inset-0 z-99999 bg-black">
          {(bsodPhase === 'bsod' || bsodPhase === 'glitch') && (
            <div className={`w-full h-full bg-[#0078d7] flex items-center justify-center p-10 ${bsodPhase === 'glitch' ? 'bsod-glitch' : ''}`}>
              <div className="max-w-2xl text-white font-mono space-y-6">
                <p className="text-[80px] leading-none">:(</p>
                <h1 className="text-2xl font-bold">Your portfolio ran into a problem and needs to restart.</h1>
                <p className="text-base opacity-80">Error: KONAMI_CODE_DETECTED</p>
                <div className="text-xs opacity-50 space-y-1 leading-relaxed">
                  <p>*** STOP: 0x0000K0DE (0xUPUPDOWN, 0xDOWNLEFT, 0xRIGHTBA, 0xSECRET)</p>
                  <p>*** portfolio.exe &mdash; KONAMI_OVERRIDE initiated at 0xDEADBEEF</p>
                  <p className="pt-4">Collecting error data.......... 100% complete</p>
                  <p>Physical memory dump............. complete</p>
                  <p>Preparing system override........ ready</p>
                </div>
              </div>
            </div>
          )}
          {bsodPhase === 'black' && <div className="w-full h-full bg-black" />}
          {bsodPhase === 'reboot' && (
            <div className="w-full h-full bg-black flex flex-col items-center justify-center gap-6 font-mono">
              <p className="text-[#00ff41] text-lg tracking-widest animate-pulse">
                {enteringMatrix ? '> ENTERING THE MATRIX...' : '> RESTORING SYSTEM...'}
              </p>
              <div className="flex gap-2">
                {[0, 1, 2].map(i => (
                  <div key={i} className="w-2 h-2 bg-[#00ff41] rounded-full animate-bounce" style={{ animationDelay: `${i * 0.15}s` }} />
                ))}
              </div>
            </div>
          )}
          {bsodPhase === 'done' && <div className="w-full h-full bg-black animate-fade-out" />}
        </div>
      )}

      {/* Matrix CRT scanlines + vignette */}
      {matrixMode && <div className="matrix-scanlines" />}

    </div>
  );
}
