import ForensicGame from './ForensicGame';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { playClick, playSuccess, playError, playCaseSolved } from './soundFx';

// Kumpulan ikon SVG inline ringan
const Icon = ({ name, className = 'w-5 h-5' }) => {
  const paths = {
    arrowRight: <path d="M5 12h14M13 5l7 7-7 7" />,
    arrowLeft: <path d="M19 12H5M11 19l-7-7 7-7" />,
    check: <path d="M20 6L9 17l-5-5" />,
    x: <path d="M18 6L6 18M6 6l12 12" />,
    user: (
      <>
        <circle cx="12" cy="8" r="4" />
        <path d="M4 20c1.5-4 14.5-4 16 0" />
      </>
    ),
    alert: (
      <>
        <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
        <path d="M12 9v4M12 17h.01" />
      </>
    ),
    clipboard: (
      <>
        <rect x="8" y="2" width="8" height="4" rx="1" />
        <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
        <path d="M9 12h6M9 16h4" />
      </>
    ),
    fileText: (
      <>
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <path d="M14 2v6h6M8 13h8M8 17h5" />
      </>
    ),
    drop: <path d="M12 2.69l5.66 5.66a8 8 0 1 1-11.31 0z" />,
    flask: (
      <>
        <path d="M9 3h6M10 3v6.5L4.5 19a2 2 0 0 0 1.7 3h11.6a2 2 0 0 0 1.7-3L14 9.5V3" />
        <path d="M7.5 15h9" />
      </>
    ),
    swab: (
      <>
        <path d="M4 20L15.5 8.5" />
        <ellipse cx="18" cy="6" rx="2.5" ry="3.5" transform="rotate(45 18 6)" />
      </>
    ),
    dna: (
      <>
        <path d="M7 3c0 5 10 5 10 10s-10 5-10 10" />
        <path d="M17 3c0 5-10 5-10 10s10 5 10 10" />
        <path d="M8.5 7h7M9 17h6" />
      </>
    ),
    shield: <path d="M12 2l8 4v6c0 5.5-3.8 10.7-8 12-4.2-1.3-8-6.5-8-12V6l8-4z" />,
    layers: (
      <>
        <path d="M12 2l9 5-9 5-9-5 9-5z" />
        <path d="M3 12l9 5 9-5M3 17l9 5 9-5" />
      </>
    ),
    cpu: (
      <>
        <rect x="6" y="6" width="12" height="12" rx="2" />
        <path d="M9 1v5M15 1v5M9 18v5M15 18v5M1 9h5M1 15h5M18 9h5M18 15h5" />
      </>
    ),
    activity: <path d="M2 12h4l3-8 6 16 3-8h4" />,
    mail: (
      <>
        <rect x="3" y="5" width="18" height="14" rx="2" />
        <path d="M3 7l9 6 9-6" />
      </>
    ),
    refresh: (
      <>
        <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
        <path d="M3 3v5h5" />
      </>
    ),
    award: (
      <>
        <circle cx="12" cy="8" r="5" />
        <path d="M8.5 12.5L7 22l5-2.5L17 22l-1.5-9.5" />
      </>
    ),
    microscope: (
      <>
        <path d="M6 18h8M3 22h18M14 22a7 7 0 1 0 0-14h-1" />
        <path d="M9 14h2M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2z" />
        <path d="M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3" />
      </>
    ),
  };

  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      {paths[name]}
    </svg>
  );
};

const WindowFrame = ({ children, title = '', stepLabel = '' }) => (
  <motion.div
    initial={{ opacity: 0, y: 22, scale: 0.98 }}
    animate={{ opacity: 1, y: 0, scale: 1 }}
    exit={{ opacity: 0, y: -18, scale: 0.98 }}
    transition={{ duration: 0.3, type: 'spring', bounce: 0.2 }}
    className="bg-[#0c1526]/95 backdrop-blur-md rounded-2xl shadow-[0_20px_60px_rgba(0,0,0,0.55)] overflow-hidden border border-slate-700/80 w-full max-w-4xl mx-auto text-slate-100"
  >
    <div className="bg-[#070e1c] border-b border-slate-800 px-4 py-3 flex items-center justify-between gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <div className="flex gap-1.5 shrink-0">
          <div className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
          <div className="w-2.5 h-2.5 rounded-full bg-amber-400/80" />
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" />
        </div>
        <div className="text-slate-200 text-xs font-semibold tracking-wider uppercase truncate">
          {title}
        </div>
      </div>
      {stepLabel && (
        <span className="text-[11px] font-mono font-bold text-cyan-300 bg-cyan-950/70 border border-cyan-500/30 px-2.5 py-0.5 rounded-full shrink-0">
          {stepLabel}
        </span>
      )}
    </div>
    <div className="p-5 sm:p-6 md:p-8">{children}</div>
  </motion.div>
);

export default function App() {
  const [step, setStep] = useState(0);
  const [mode, setMode] = useState('menu'); // 'menu' | 'materi' | 'game'

  const [sampleStatus, setSampleStatus] = useState(null);
  const [errorId, setErrorId] = useState(null);
  const [targetStatus, setTargetStatus] = useState(null);

  const [activeProcess, setActiveProcess] = useState(null);
  const [visitedProcesses, setVisitedProcesses] = useState([]);

  const [isResultOpen, setIsResultOpen] = useState(false);
  const [interpStatus, setInterpStatus] = useState(null);

  const [quizStarted, setQuizStarted] = useState(false);
  const [quizStep, setQuizStep] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizSelectedOption, setQuizSelectedOption] = useState(null);
  const [quizShowFeedback, setQuizShowFeedback] = useState(false);

  const postTestQuestions = [
    {
      q: '"Apa itu HPV?", tipe HPV risiko tinggi seperti tipe 16 dan 18 dapat menyebabkan...',
      options: [
        'A. Kutil kelamin',
        'B. Kanker, terutama kanker serviks',
        'C. Infeksi saluran pernapasan',
        'D. Ruam pada kulit tubuh',
      ],
      answer: 1,
    },
    {
      q: 'Bagaimana cara penularan utama virus HPV menurut informasi?',
      options: [
        'A. Melalui udara dan bersin',
        'B. Melalui makanan dan minuman yang terkontaminasi',
        'C. Melalui kontak kulit-ke-kulit/intim, termasuk aktivitas seksual',
        'D. Melalui gigitan serangga',
      ],
      answer: 2,
    },
    {
      q: 'Berapa jumlah estimasi kasus kanker di seluruh dunia setiap tahun yang disebabkan oleh HPV berdasarkan hasil penelitian?',
      options: [
        'A. Sekitar 400.000 kasus',
        'B. Sekitar 500.000 kasus',
        'C. Sekitar 690.000 kasus',
        'D. Sekitar 1.000.000 kasus',
      ],
      answer: 2,
    },
    {
      q: 'Berikut ini adalah beberapa jenis penyakit/kanker yang berhubungan dengan HPV yang disebutkan dalam poster, kecuali...',
      options: [
        'A. Kanker serviks',
        'B. Kanker orofaring',
        'C. Kutil kelamin',
        'D. Kanker paru-paru',
      ],
      answer: 3,
    },
    {
      q: 'Berapa usia yang direkomendasikan untuk menerima vaksinasi HPV (dan dapat dilanjutkan hingga usia 26 tahun)?',
      options: [
        'A. Usia 5–8 tahun',
        'B. Usia 9–14 tahun',
        'C. Usia 15–18 tahun',
        'D. Usia 20–25 tahun',
      ],
      answer: 1,
    },
  ];

  const nextStep = () => {
    playClick();
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setStep((prev) => prev + 1);
  };

  const resetApp = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setStep(0);
    setSampleStatus(null);
    setTargetStatus(null);
    setActiveProcess(null);
    setVisitedProcesses([]);
    setIsResultOpen(false);
    setInterpStatus(null);
    setErrorId(null);

    setQuizStarted(false);
    setQuizStep(0);
    setQuizScore(0);
    setQuizSelectedOption(null);
    setQuizShowFeedback(false);
  };

  const handleCheck = (isCorrect, id, setStatus) => {
    if (!isCorrect) {
      playError();
      setErrorId(id);
      setStatus('error');
      setTimeout(() => setErrorId(null), 500);
    } else {
      playSuccess();
      setStatus('success');
      setErrorId(null);
    }
  };

  const labProcesses = [
    {
      id: 1,
      icon: 'swab',
      shortTitle: 'Preparasi',
      title: '1. Swab Serviks (Preparasi)',
      desc: 'Penerimaan & Verifikasi Sampel: Sampel usapan serviks yang dibawa dalam cairan khusus diterima oleh lab. Di tahap ini, ATLM memastikan data pasien sesuai dan cairan sampel tidak kotor. Sampel wajib dijaga pada suhu dingin (2–8°C) agar materi genetik (DNA) virus di dalamnya tetap utuh dan tidak rusak sebelum diperiksa.',
    },
    {
      id: 2,
      icon: 'flask',
      shortTitle: 'Ekstraksi',
      title: '2. Ekstraksi DNA',
      desc: 'Isolasi & Pemurnian: Ini adalah tahap untuk "memancing" DNA virus keluar. Sel-sel sampel akan dipecah menggunakan cairan kimia khusus. Setelah DNA keluar, sampel dicuci berulang kali untuk membuang lemak, protein, atau kotoran sel lainnya. Hasil akhirnya adalah cairan berisi untaian DNA murni yang bersih dan berkualitas tinggi.',
    },
    {
      id: 3,
      icon: 'cpu',
      shortTitle: 'PCR',
      title: '3. Amplifikasi (PCR)',
      desc: 'Penggandaan DNA: DNA hasil ekstraksi jumlahnya masih terlalu sedikit untuk dideteksi. Sampel kemudian dicampur cairan reagen dan dimasukkan ke mesin PCR. Mesin ini akan melakukan pemanasan dan pendinginan secara berulang (seperti mesin fotokopi), menggandakan target DNA virus HPV hingga menjadi jutaan salinan.',
    },
    {
      id: 4,
      icon: 'activity',
      shortTitle: 'Real-Time',
      title: '4. Deteksi Real-Time',
      desc: 'Pembacaan Sinyal Cahaya: Bersamaan dengan proses penggandaan, mesin menembakkan sinar optik khusus. Jika ada DNA virus, zat pendar (fluoresensi) di dalam tabung akan menyala dan ditangkap oleh sensor mesin secara langsung (real-time). Jika pendaran cahaya ini melewati batas ambang tertentu, maka grafik akan naik menandakan virus terdeteksi.',
    },
    {
      id: 5,
      icon: 'fileText',
      shortTitle: 'Output',
      title: '5. Output Hasil',
      desc: 'Validasi & Pelaporan: Sebelum mencetak hasil, ATLM wajib meneliti grafik kurva dari mesin untuk memastikan tidak ada kesalahan alat (validasi kontrol). Setelah dipastikan akurat, hasil dirilis untuk dokter. Laporan ini bisa membedakan apakah pasien positif terkena HPV tipe risiko tinggi (seperti tipe 16 & 18 penyebab kanker) atau tidak.',
    },
  ];

  const handleProcessClick = (id) => {
    playClick();
    setActiveProcess(id);
    if (!visitedProcesses.includes(id)) {
      setVisitedProcesses([...visitedProcesses, id]);
    }
  };

  // Confetti saat selesai Post-Test dengan skor bagus
  useEffect(() => {
    if (mode === 'materi' && step === 7 && quizStarted && quizStep === 5 && quizScore >= 3) {
      playSuccess();
      confetti({ particleCount: 110, spread: 70, origin: { y: 0.6 } });
    }
  }, [mode, step, quizStarted, quizStep, quizScore]);

  // Fanfare & Confetti meriah saat masuk Outro Mode Materi (Step 8)
  useEffect(() => {
    if (mode === 'materi' && step === 8) {
      playCaseSolved();
      confetti({ particleCount: 100, spread: 75, origin: { x: 0.25, y: 0.6 } });
      const t = setTimeout(() => {
        confetti({ particleCount: 100, spread: 75, origin: { x: 0.75, y: 0.6 } });
      }, 280);
      return () => clearTimeout(t);
    }
  }, [mode, step]);

  const activeProcessData = labProcesses.find((p) => p.id === activeProcess);

  return (
    <div className="min-h-screen bg-[#070d19] font-sans text-slate-100 flex flex-col justify-between relative overflow-x-hidden">
      {/* Background Ambient Glow & Subtle Dot Grid */}
      <div
        className="fixed inset-0 pointer-events-none z-0 opacity-35"
        style={{
          backgroundImage: 'radial-gradient(rgba(148,163,184,0.22) 1px, transparent 1px)',
          backgroundSize: '28px 28px',
        }}
      />
      <div className="fixed -top-32 -left-32 w-96 h-96 rounded-full bg-cyan-500/15 blur-[110px] pointer-events-none z-0" />
      <div className="fixed top-1/3 -right-32 w-96 h-96 rounded-full bg-blue-600/15 blur-[120px] pointer-events-none z-0" />
      <div className="fixed bottom-0 left-1/3 w-80 h-80 rounded-full bg-amber-500/10 blur-[120px] pointer-events-none z-0" />

      {/* === KONTEN UTAMA === */}
      <main className="flex-1 flex items-center justify-center p-4 sm:p-6 py-10 z-10 w-full">
        {/* MODE 0: MENU UTAMA */}
        {mode === 'menu' && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="w-full max-w-4xl mx-auto text-center"
          >
            <div className="inline-flex items-center gap-2 bg-cyan-500/10 text-cyan-300 border border-cyan-400/30 px-4 py-1.5 rounded-full text-[11px] font-bold tracking-[0.16em] uppercase mb-5 shadow-[0_0_20px_rgba(6,182,212,0.12)]">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
              Platform Pembelajaran Interaktif ATLM
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-black tracking-tight mb-4 bg-gradient-to-b from-white via-slate-100 to-slate-400 bg-clip-text text-transparent">
              LAB INVESTIGATION
            </h1>
            <p className="text-slate-400 text-sm sm:text-base mb-10 max-w-xl mx-auto leading-relaxed">
              Pilih mode pembelajaran di bawah ini untuk memulai simulasi deteksi HPV DNA atau memecahkan kasus forensik DNA.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
              {/* Pilihan 1: Materi HPV */}
              <motion.button
                whileHover={{ y: -6 }}
                whileTap={{ scale: 0.985 }}
                onClick={() => {
                  playClick();
                  resetApp();
                  setMode('materi');
                }}
                className="group bg-[#0c1526]/90 backdrop-blur-md hover:bg-[#0f1b30] rounded-2xl border border-slate-700/80 hover:border-cyan-400/70 shadow-[0_12px_40px_rgba(0,0,0,0.45)] hover:shadow-[0_0_35px_rgba(6,182,212,0.2)] transition-all overflow-hidden flex flex-col justify-between"
              >
                <div className="w-full">
                  <div className="relative h-36 w-full overflow-hidden bg-slate-900">
                    <img
                      src="/rs-forensik.png"
                      alt="Laboratorium Deteksi HPV"
                      className="w-full h-full object-cover opacity-75 group-hover:scale-105 group-hover:opacity-90 transition-all duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0c1526] via-[#0c1526]/55 to-cyan-950/20" />
                    <span className="absolute top-3.5 left-4 inline-flex items-center gap-1.5 bg-cyan-950/90 border border-cyan-400/50 text-cyan-300 text-[11px] font-black tracking-wider px-3 py-1 rounded-full">
                      <Icon name="microscope" className="w-3.5 h-3.5" />
                      MODE 01 • MATERI
                    </span>
                  </div>

                  <div className="px-6 pt-2 pb-5">
                    <h2 className="text-xl font-black text-white mb-2 group-hover:text-cyan-200 transition-colors">
                      Edukasi Deteksi HPV DNA
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                      Pelajari alur pemeriksaan laboratorium HPV mulai dari informasi pasien, pemilihan sampel, tahapan PCR, hingga post-test evaluasi.
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-1">
                  <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-cyan-500/15 border border-cyan-400/35 text-cyan-300 text-xs sm:text-sm font-bold group-hover:bg-cyan-500 group-hover:text-slate-950 transition-all">
                    Buka Materi
                    <Icon name="arrowRight" className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </motion.button>

              {/* Pilihan 2: Games Forensik */}
              <motion.button
                whileHover={{ y: -6 }}
                whileTap={{ scale: 0.985 }}
                onClick={() => {
                  playClick();
                  setMode('game');
                }}
                className="group bg-[#0c1526]/90 backdrop-blur-md hover:bg-[#0f1b30] rounded-2xl border border-slate-700/80 hover:border-amber-400/70 shadow-[0_12px_40px_rgba(0,0,0,0.45)] hover:shadow-[0_0_35px_rgba(245,158,11,0.2)] transition-all overflow-hidden flex flex-col justify-between"
              >
                <div className="w-full">
                  <div className="relative h-36 w-full overflow-hidden bg-slate-900">
                    <img
                      src="/crash.png"
                      alt="Kasus Forensik DNA"
                      className="w-full h-full object-cover opacity-75 group-hover:scale-105 group-hover:opacity-90 transition-all duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0c1526] via-[#0c1526]/55 to-amber-950/20" />
                    <span className="absolute top-3.5 left-4 inline-flex items-center gap-1.5 bg-amber-950/90 border border-amber-400/50 text-amber-300 text-[11px] font-black tracking-wider px-3 py-1 rounded-full">
                      <Icon name="dna" className="w-3.5 h-3.5" />
                      MODE 02 • GAMES
                    </span>
                  </div>

                  <div className="px-6 pt-2 pb-5">
                    <h2 className="text-xl font-black text-white mb-2 group-hover:text-amber-200 transition-colors">
                      Mystery Lab: Forensic Investigation
                    </h2>
                    <p className="text-xs sm:text-sm text-slate-400 leading-relaxed">
                      Pecahkan 2 level kasus forensik—mulai dari tragedi kecelakaan pesawat hingga misteri pembunuhan—melalui olah TKP, pemeriksaan lab DNA, dan pencocokan profil STR.
                    </p>
                  </div>
                </div>

                <div className="px-6 pb-6 pt-1">
                  <span className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500/15 border border-amber-400/35 text-amber-300 text-xs sm:text-sm font-bold group-hover:bg-amber-400 group-hover:text-slate-950 transition-all">
                    Mainkan Game
                    <Icon name="arrowRight" className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                  </span>
                </div>
              </motion.button>
            </div>
          </motion.div>
        )}

        {/* MODE 2: FORENSIC GAME */}
        {mode === 'game' && <ForensicGame onBackToMenu={() => setMode('menu')} />}

        {/* MODE 1: MATERI HPV */}
        {mode === 'materi' && (
          <div className="w-full max-w-4xl mx-auto">
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
              <button
                onClick={() => {
                  playClick();
                  setMode('menu');
                }}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-[#0c1526]/90 hover:bg-slate-800 text-slate-200 text-xs font-bold border border-slate-700/80 transition-colors"
              >
                <Icon name="arrowLeft" className="w-3.5 h-3.5" />
                Kembali ke Menu Utama
              </button>

              {step > 0 && step <= 7 && (
                <div className="flex items-center gap-2.5 bg-[#0c1526]/90 border border-slate-800 px-3 py-1.5 rounded-lg">
                  <span className="text-[11px] font-mono font-bold text-slate-400">
                    PROGRES {step}/7
                  </span>
                  <div className="w-24 h-1.5 rounded-full bg-slate-800 overflow-hidden">
                    <motion.div
                      animate={{ width: `${(step / 7) * 100}%` }}
                      className="h-full bg-gradient-to-r from-cyan-500 to-emerald-400"
                    />
                  </div>
                </div>
              )}
            </div>

            <AnimatePresence mode="wait">
              {/* STEP 0: HALAMAN AWAL MATERI */}
              {step === 0 && (
                <motion.div
                  key="step0"
                  initial={{ opacity: 0, scale: 0.96, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: -12 }}
                  className="relative overflow-hidden rounded-2xl border border-cyan-500/30 bg-[#0c1526]/95 p-8 sm:p-14 text-center shadow-[0_20px_60px_rgba(0,0,0,0.55)]"
                >
                  <img
                    src="/rs-forensik.png"
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#09111f] via-[#0c1526]/80 to-[#09111f]/75 pointer-events-none" />

                  <div className="relative z-10 max-w-xl mx-auto">
                    <span className="inline-flex items-center gap-2 bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 px-4 py-1.5 rounded-full text-xs font-bold tracking-wider uppercase mb-6">
                      <Icon name="microscope" className="w-4 h-4" />
                      Modul Studi Kasus • ATLM
                    </span>

                    <h1 className="text-3xl sm:text-5xl font-black text-white mb-4 tracking-tight leading-tight">
                      <span className="text-cyan-400">HPV DNA</span>
                      <br />
                      Lab Investigation
                    </h1>
                    <p className="text-slate-300 mb-9 text-sm sm:text-base leading-relaxed">
                      Ikuti alur pemeriksaan laboratorium molekuler mulai dari analisis kasus pasien hingga interpretasi hasil PCR dan evaluasi akhir.
                    </p>
                    <motion.button
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={nextStep}
                      className="inline-flex items-center gap-2.5 bg-cyan-500 hover:bg-cyan-400 text-slate-950 px-8 py-3.5 rounded-xl font-black tracking-wide shadow-[0_0_25px_rgba(6,182,212,0.35)] transition-colors text-sm sm:text-base uppercase"
                    >
                      Start Investigation
                      <Icon name="arrowRight" className="w-4 h-4" />
                    </motion.button>
                  </div>
                </motion.div>
              )}

              {/* STEP 1: INFORMASI PASIEN */}
              {step === 1 && (
                <WindowFrame key="step1" title="Informasi Pasien" stepLabel="CASE #001">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4 mb-6">
                    <div>
                      <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-cyan-400">
                        Rekam Medis Kasus
                      </span>
                      <h2 className="font-black text-xl sm:text-2xl text-white">
                        Informasi Pasien
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
                        Baca data klinis pasien dengan seksama sebelum menentukan sampel.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 mb-8">
                    <div className="flex gap-4 items-start p-5 bg-slate-900/80 rounded-xl border border-slate-700/80">
                      <div className="w-12 h-12 sm:w-14 sm:h-14 bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 rounded-xl flex items-center justify-center shrink-0">
                        <Icon name="user" className="w-6 h-6 sm:w-7 sm:h-7" />
                      </div>
                      <div className="text-xs sm:text-sm space-y-1.5 w-full text-slate-300">
                        <p className="flex">
                          <span className="text-slate-500 w-28 shrink-0">Nama</span>
                          <span className="font-bold text-white">: Ny. A</span>
                        </p>
                        <p className="flex">
                          <span className="text-slate-500 w-28 shrink-0">Usia</span>
                          <span>: 28 Tahun</span>
                        </p>
                        <p className="flex">
                          <span className="text-slate-500 w-28 shrink-0">Jenis Kelamin</span>
                          <span>: Perempuan</span>
                        </p>
                        <p className="flex">
                          <span className="text-slate-500 w-28 shrink-0">Alamat</span>
                          <span>: -</span>
                        </p>
                      </div>
                    </div>

                    <div className="bg-rose-950/35 p-5 rounded-xl border border-rose-500/35 text-xs sm:text-sm">
                      <p className="font-bold mb-2.5 text-rose-300 flex items-center gap-2 uppercase tracking-wide text-xs">
                        <Icon name="alert" className="w-4 h-4" />
                        Keluhan Utama
                      </p>
                      <ul className="list-disc pl-5 space-y-1.5 text-rose-100/90">
                        <li>Keputihan tidak normal</li>
                        <li>Pendarahan setelah hubungan seksual</li>
                        <li>Nyeri pada area genital</li>
                      </ul>
                    </div>

                    <div className="bg-amber-950/30 p-5 rounded-xl border border-amber-500/35 text-xs sm:text-sm">
                      <p className="font-bold mb-2.5 text-amber-300 flex items-center gap-2 uppercase tracking-wide text-xs">
                        <Icon name="clipboard" className="w-4 h-4" />
                        Riwayat Klinis
                      </p>
                      <ul className="list-disc pl-5 space-y-1.5 text-amber-100/90">
                        <li>Aktivitas seksual tidak menggunakan alat kontrasepsi</li>
                        <li>Riwayat infeksi menular seksual (-)</li>
                        <li>HPV sebelumnya (-)</li>
                      </ul>
                    </div>

                    <div className="bg-cyan-950/35 p-5 rounded-xl border border-cyan-500/35 text-xs sm:text-sm flex flex-col justify-center">
                      <p className="font-bold mb-2 text-cyan-300 flex items-center gap-2 uppercase tracking-wide text-xs">
                        <Icon name="fileText" className="w-4 h-4" />
                        Surat Pengantar
                      </p>
                      <p className="text-cyan-100 font-medium leading-relaxed">
                        Pemeriksaan Laboratorium Molekuler untuk deteksi HPV DNA.
                      </p>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={nextStep}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 px-8 py-3 rounded-xl font-black text-sm shadow-[0_0_20px_rgba(6,182,212,0.25)] transition-colors"
                    >
                      NEXT
                      <Icon name="arrowRight" className="w-4 h-4" />
                    </motion.button>
                  </div>
                </WindowFrame>
              )}

              {/* STEP 2: PILIH SAMPEL */}
              {step === 2 && (
                <WindowFrame key="step2" title="Pilih Sampel" stepLabel="TAHAP 1">
                  <div className="mb-6">
                    <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-cyan-400">
                      Pra-Analitik
                    </span>
                    <h2 className="font-black text-xl sm:text-2xl text-white">
                      Choose The Sample
                    </h2>
                    <p className="text-slate-400 text-xs sm:text-sm mt-1">
                      Sampel klinis apa yang paling tepat diambil untuk pemeriksaan deteksi HPV DNA?
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-5 mb-6">
                    {[
                      { id: 'darah', icon: 'drop', label: 'Darah', sub: 'Sampel vena / serum', isCorrect: false },
                      { id: 'urin', icon: 'flask', label: 'Urin', sub: 'Sampel saluran kemih', isCorrect: false },
                      { id: 'swab', icon: 'swab', label: 'Swab Serviks', sub: 'Usapan sel epitel serviks', isCorrect: true },
                    ].map((item) => {
                      const isSelectedCorrect = sampleStatus === 'success' && item.isCorrect;
                      const isErr = errorId === item.id;
                      return (
                        <motion.button
                          key={item.id}
                          animate={isErr ? { x: [-8, 8, -8, 8, 0] } : {}}
                          whileHover={sampleStatus !== 'success' ? { y: -3 } : {}}
                          onClick={() => handleCheck(item.isCorrect, item.id, setSampleStatus)}
                          className={`p-6 border-2 rounded-2xl flex sm:flex-col items-center justify-start sm:justify-center gap-4 text-left sm:text-center transition-all ${
                            isSelectedCorrect
                              ? 'border-emerald-400 bg-emerald-950/45 shadow-[0_0_24px_rgba(16,185,129,0.2)]'
                              : isErr
                              ? 'border-rose-500 bg-rose-950/45'
                              : sampleStatus === 'success'
                              ? 'border-slate-800 bg-slate-900/40 opacity-40 pointer-events-none'
                              : 'border-slate-700/80 bg-slate-900/80 hover:border-cyan-400/70 hover:bg-slate-800/80'
                          }`}
                        >
                          <div
                            className={`w-14 h-14 rounded-xl flex items-center justify-center shrink-0 border ${
                              isSelectedCorrect
                                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                                : isErr
                                ? 'bg-rose-500/20 border-rose-400 text-rose-300'
                                : 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300'
                            }`}
                          >
                            <Icon name={item.icon} className="w-7 h-7" />
                          </div>
                          <div>
                            <span className="font-bold text-base text-white block">{item.label}</span>
                            <span className="text-xs text-slate-400">{item.sub}</span>
                          </div>
                        </motion.button>
                      );
                    })}
                  </div>

                  <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 min-h-[3.5rem]">
                    <AnimatePresence>
                      {sampleStatus === 'error' && (
                        <motion.div
                          initial={{ opacity: 0, x: -12 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0 }}
                          className="text-rose-200 flex items-center gap-3 font-semibold bg-rose-950/60 px-4 py-3 rounded-xl border border-rose-500/40 text-xs sm:text-sm"
                        >
                          <Icon name="x" className="w-4 h-4 text-rose-400 shrink-0" />
                          <div>
                            Not quite!{' '}
                            <span className="font-normal text-rose-200/85 block">
                              Sampel ini tidak sesuai. Coba pilih lagi.
                            </span>
                          </div>
                        </motion.div>
                      )}
                      {sampleStatus === 'success' && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.94 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="text-emerald-200 font-bold bg-emerald-950/60 px-4 py-3 rounded-xl border border-emerald-500/40 flex items-center gap-2.5 text-xs sm:text-sm"
                        >
                          <Icon name="check" className="w-4 h-4 text-emerald-400 shrink-0" />
                          Correct! Sampel swab serviks tepat untuk deteksi HPV DNA.
                        </motion.div>
                      )}
                    </AnimatePresence>
                    <motion.button
                      onClick={nextStep}
                      disabled={sampleStatus !== 'success'}
                      className={`inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl font-black text-sm sm:ml-auto transition-all ${
                        sampleStatus === 'success'
                          ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-[0_0_20px_rgba(6,182,212,0.25)]'
                          : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                      }`}
                    >
                      NEXT
                      <Icon name="arrowRight" className="w-4 h-4" />
                    </motion.button>
                  </div>
                </WindowFrame>
              )}

              {/* STEP 3: TARGET PEMERIKSAAN */}
              {step === 3 && (
                <WindowFrame key="step3" title="Target Pemeriksaan" stepLabel="TAHAP 2">
                  <div className="mb-6">
                    <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-cyan-400">
                      Identifikasi Molekuler
                    </span>
                    <h2 className="font-black text-xl sm:text-2xl text-white">
                      What Are We Looking For?
                    </h2>
                    <p className="text-slate-400 text-xs sm:text-sm mt-1">
                      Target biologis apa yang harus dideteksi dari sampel swab serviks tersebut?
                    </p>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6">
                    {[
                      { id: 'protein', icon: 'layers', label: 'Protein', isCorrect: false },
                      { id: 'antibodi', icon: 'shield', label: 'Antibodi', isCorrect: false },
                      { id: 'dna', icon: 'dna', label: 'DNA target HPV', isCorrect: true },
                      { id: 'darah', icon: 'drop', label: 'Sel Darah Merah', isCorrect: false },
                    ].map((item) => {
                      const isSelectedCorrect = targetStatus === 'success' && item.isCorrect;
                      const isErr = errorId === item.id;
                      return (
                        <motion.button
                          key={item.id}
                          animate={isErr ? { x: [-8, 8, -8, 8, 0] } : {}}
                          whileHover={targetStatus !== 'success' ? { y: -3 } : {}}
                          onClick={() => handleCheck(item.isCorrect, item.id, setTargetStatus)}
                          className={`p-5 border-2 rounded-2xl flex flex-col items-center justify-center gap-3 font-bold text-sm transition-all ${
                            isSelectedCorrect
                              ? 'border-emerald-400 bg-emerald-950/45 shadow-[0_0_24px_rgba(16,185,129,0.2)]'
                              : isErr
                              ? 'border-rose-500 bg-rose-950/45'
                              : targetStatus === 'success'
                              ? 'border-slate-800 bg-slate-900/40 opacity-40 pointer-events-none'
                              : 'border-slate-700/80 bg-slate-900/80 hover:border-cyan-400/70 hover:bg-slate-800/80 text-white'
                          }`}
                        >
                          <div
                            className={`w-12 h-12 rounded-xl flex items-center justify-center border ${
                              isSelectedCorrect
                                ? 'bg-emerald-500/20 border-emerald-400 text-emerald-300'
                                : isErr
                                ? 'bg-rose-500/20 border-rose-400 text-rose-300'
                                : 'bg-cyan-500/10 border-cyan-500/30 text-cyan-300'
                            }`}
                          >
                            <Icon name={item.icon} className="w-6 h-6" />
                          </div>
                          <span className="text-center leading-snug">{item.label}</span>
                        </motion.button>
                      );
                    })}
                  </div>

                  <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 min-h-[3.5rem]">
                    <AnimatePresence>
                      {targetStatus === 'error' && (
                        <motion.div
                          initial={{ opacity: 0, x: -12 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0 }}
                          className="text-rose-200 flex items-center gap-3 font-semibold bg-rose-950/60 px-4 py-3 rounded-xl border border-rose-500/40 text-xs sm:text-sm"
                        >
                          <Icon name="x" className="w-4 h-4 text-rose-400 shrink-0" />
                          <div>
                            Not quite!{' '}
                            <span className="font-normal text-rose-200/85 block">
                              Target kurang tepat. Coba lagi.
                            </span>
                          </div>
                        </motion.div>
                      )}
                      {targetStatus === 'success' && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.94 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="text-emerald-200 font-bold bg-emerald-950/60 px-4 py-3 rounded-xl border border-emerald-500/40 flex items-center gap-2.5 text-xs sm:text-sm"
                        >
                          <Icon name="check" className="w-4 h-4 text-emerald-400 shrink-0" />
                          Correct! Target pemeriksaan adalah materi genetik DNA HPV.
                        </motion.div>
                      )}
                    </AnimatePresence>
                    <motion.button
                      onClick={nextStep}
                      disabled={targetStatus !== 'success'}
                      className={`inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl font-black text-sm sm:ml-auto transition-all ${
                        targetStatus === 'success'
                          ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-[0_0_20px_rgba(6,182,212,0.25)]'
                          : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                      }`}
                    >
                      NEXT
                      <Icon name="arrowRight" className="w-4 h-4" />
                    </motion.button>
                  </div>
                </WindowFrame>
              )}

              {/* STEP 4: PROSES LAB INTERAKTIF */}
              {step === 4 && (
                <WindowFrame key="step4" title="Proses Laboratorium" stepLabel="TAHAP 3">
                  <div className="mb-4">
                    <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-cyan-400">
                      Alur Analitik PCR
                    </span>
                    <h2 className="font-black text-xl sm:text-2xl text-white">
                      Follow The Lab Process
                    </h2>
                  </div>

                  <p className="text-xs sm:text-sm mb-6 bg-amber-950/35 text-amber-200 px-4 py-3 rounded-xl border border-amber-500/35 flex items-center gap-2.5">
                    <Icon name="clipboard" className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>
                      <strong>Instruksi:</strong> Klik setiap tahapan di bawah ini untuk membaca penjelasannya.
                    </span>
                  </p>

                  <div className="grid grid-cols-2 sm:flex sm:flex-row justify-between items-center gap-3 sm:gap-2 bg-slate-900/80 p-4 sm:p-6 rounded-2xl border border-slate-700/80 mb-6">
                    {labProcesses.map((item, idx) => {
                      const isActive = activeProcess === item.id;
                      const isVisited = visitedProcesses.includes(item.id);
                      return (
                        <React.Fragment key={item.id}>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleProcessClick(item.id)}
                            className={`text-center flex flex-col items-center p-2.5 rounded-xl transition-all ${
                              idx === 4 ? 'col-span-2 sm:col-span-1' : ''
                            } ${
                              isActive
                                ? 'bg-cyan-500/15 ring-2 ring-cyan-400'
                                : 'hover:bg-slate-800/80'
                            }`}
                          >
                            <div
                              className={`w-12 h-12 sm:w-14 sm:h-14 mb-2 rounded-full flex items-center justify-center border-2 transition-colors ${
                                isActive
                                  ? 'bg-cyan-500/20 border-cyan-400 text-cyan-300'
                                  : isVisited
                                  ? 'bg-emerald-950/70 border-emerald-400 text-emerald-300'
                                  : 'bg-slate-950 border-slate-700 text-slate-400'
                              }`}
                            >
                              <Icon name={item.icon} className="w-5 h-5 sm:w-6 sm:h-6" />
                            </div>
                            <p
                              className={`font-bold text-xs ${
                                isActive
                                  ? 'text-cyan-300'
                                  : isVisited
                                  ? 'text-emerald-300'
                                  : 'text-slate-300'
                              }`}
                            >
                              {item.shortTitle}
                            </p>
                          </motion.button>
                          {idx < 4 && (
                            <Icon name="arrowRight" className="w-4 h-4 text-slate-600 hidden sm:block shrink-0" />
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>

                  <div className="min-h-[9rem] mb-6">
                    <AnimatePresence mode="wait">
                      {activeProcessData ? (
                        <motion.div
                          key={activeProcessData.id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="bg-cyan-950/35 border border-cyan-500/30 border-l-4 border-l-cyan-400 p-5 rounded-xl"
                        >
                          <h4 className="font-bold text-cyan-200 mb-2 flex items-center gap-2.5 text-sm sm:text-base">
                            <Icon name={activeProcessData.icon} className="w-5 h-5 text-cyan-400 shrink-0" />
                            {activeProcessData.title}
                          </h4>
                          <p className="text-slate-200 text-xs sm:text-sm leading-relaxed">
                            {activeProcessData.desc}
                          </p>
                        </motion.div>
                      ) : (
                        <div className="min-h-[9rem] border-2 border-dashed border-slate-700 rounded-xl bg-slate-900/40 flex items-center justify-center text-slate-400 text-xs sm:text-sm text-center p-4">
                          Pilih salah satu tahap di atas untuk melihat detail prosedurnya.
                        </div>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="flex flex-col sm:flex-row justify-between items-center gap-3 border-t border-slate-800 pt-5">
                    {visitedProcesses.length < 5 ? (
                      <span className="text-xs font-mono font-bold text-amber-300">
                        Tahap terbaca: {visitedProcesses.length} / 5
                      </span>
                    ) : (
                      <span className="text-xs font-mono font-bold text-emerald-400 flex items-center gap-1.5">
                        <Icon name="check" className="w-4 h-4" />
                        Semua tahapan sudah dibaca
                      </span>
                    )}
                    <motion.button
                      onClick={nextStep}
                      disabled={visitedProcesses.length < 5}
                      className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl font-black text-sm transition-all ${
                        visitedProcesses.length === 5
                          ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-[0_0_20px_rgba(6,182,212,0.25)]'
                          : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                      }`}
                    >
                      NEXT
                      <Icon name="arrowRight" className="w-4 h-4" />
                    </motion.button>
                  </div>
                </WindowFrame>
              )}

              {/* STEP 5: HASIL AMPLOP */}
              {step === 5 && (
                <WindowFrame key="step5" title="Hasil Pemeriksaan" stepLabel="TAHAP 4">
                  <div className="mb-6">
                    <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-cyan-400">
                      Laporan Molekuler
                    </span>
                    <h2 className="font-black text-xl sm:text-2xl text-white">
                      Laboratory Result
                    </h2>
                  </div>

                  <div className="flex justify-center mb-8 relative min-h-[18rem] py-8 px-4 items-center bg-[#070e1c] rounded-2xl border border-slate-800">
                    <AnimatePresence mode="wait">
                      {!isResultOpen ? (
                        <motion.div
                          key="sealed"
                          exit={{ scale: 0.85, opacity: 0 }}
                          className="text-center"
                        >
                          <div className="w-56 sm:w-64 h-36 bg-gradient-to-br from-amber-500/20 to-slate-900 border-2 border-amber-400/60 rounded-xl shadow-[0_0_35px_rgba(245,158,11,0.15)] mb-6 mx-auto flex flex-col items-center justify-center gap-2 relative overflow-hidden">
                            <span className="text-[10px] font-mono tracking-[0.2em] uppercase text-amber-300/80">
                              CONFIDENTIAL • CASE #001
                            </span>
                            <Icon name="mail" className="w-11 h-11 text-amber-400" />
                          </div>
                          <motion.button
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.96 }}
                            onClick={() => {
                              playSuccess();
                              setIsResultOpen(true);
                            }}
                            className="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-300 text-slate-950 px-7 py-3 rounded-xl font-black text-sm shadow-[0_0_25px_rgba(251,191,36,0.3)] uppercase tracking-wide"
                          >
                            Open Result
                          </motion.button>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="opened"
                          initial={{ scale: 0.75, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{ type: 'spring', bounce: 0.35 }}
                          className="bg-slate-900 p-6 sm:p-8 border border-slate-700 rounded-2xl shadow-2xl w-full max-w-md relative"
                        >
                          <div className="absolute -top-3.5 right-4 bg-rose-600 text-white font-black text-[10px] tracking-widest px-3 py-1 rounded-full shadow border border-rose-400/60 uppercase">
                            Case Study
                          </div>

                          <h3 className="font-black text-center text-base sm:text-lg text-white border-b border-slate-700 pb-3 mb-5 tracking-wide">
                            HASIL PEMERIKSAAN LAB
                          </h3>
                          <div className="grid grid-cols-3 gap-y-2.5 text-xs sm:text-sm mb-6">
                            <span className="text-slate-400 font-medium">Pasien</span>
                            <span className="col-span-2 font-bold text-slate-100">: Ny. A (28 Th)</span>
                            <span className="text-slate-400 font-medium">Sampel</span>
                            <span className="col-span-2 font-bold text-slate-100">: Swab Serviks</span>
                            <span className="text-slate-400 font-medium">Target</span>
                            <span className="col-span-2 font-bold text-cyan-300">: HPV DNA</span>
                          </div>
                          <div className="flex justify-between items-center bg-slate-950 -mx-6 sm:-mx-8 -mb-6 sm:-mb-8 px-6 sm:px-8 py-5 rounded-b-2xl border-t border-slate-800">
                            <span className="font-mono font-bold text-slate-400 text-xs sm:text-sm tracking-wider">
                              STATUS HASIL
                            </span>
                            <span className="bg-rose-500/15 text-rose-300 px-4 py-1.5 rounded-lg font-black text-base sm:text-lg tracking-widest border border-rose-500/60">
                              + POSITIF
                            </span>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  <div className="flex justify-end">
                    <motion.button
                      onClick={nextStep}
                      disabled={!isResultOpen}
                      className={`w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl font-black text-sm transition-all ${
                        isResultOpen
                          ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-[0_0_20px_rgba(6,182,212,0.25)]'
                          : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                      }`}
                    >
                      NEXT
                      <Icon name="arrowRight" className="w-4 h-4" />
                    </motion.button>
                  </div>
                </WindowFrame>
              )}

              {/* STEP 6: INTERPRETASI */}
              {step === 6 && (
                <WindowFrame key="step6" title="Interpretasi" stepLabel="TAHAP 5">
                  <div className="mb-6">
                    <span className="text-[11px] font-mono font-bold uppercase tracking-widest text-cyan-400">
                      Analisis Klinis
                    </span>
                    <h2 className="font-black text-xl sm:text-2xl text-white">
                      Interpretation
                    </h2>
                    <p className="text-slate-400 text-xs sm:text-sm mt-1">
                      Berdasarkan hasil Positif di tahap sebelumnya, interpretasi medis apa yang paling tepat?
                    </p>
                  </div>

                  <div className="space-y-3 mb-7">
                    {[
                      { id: 'bakteri', label: 'A. Infeksi Bakteri Tertentu', isCorrect: false },
                      { id: 'hpv', label: 'B. Infeksi HPV (Human Papillomavirus)', isCorrect: true },
                      { id: 'parasit', label: 'C. Infeksi Parasit', isCorrect: false },
                      { id: 'negatif', label: 'D. Tidak ditemukan kelainan (Normal)', isCorrect: false },
                    ].map((item) => {
                      const isSelectedCorrect = interpStatus === 'success' && item.isCorrect;
                      const isErr = errorId === item.id;
                      return (
                        <motion.button
                          key={item.id}
                          animate={isErr ? { x: [-8, 8, -8, 8, 0] } : {}}
                          onClick={() => handleCheck(item.isCorrect, item.id, setInterpStatus)}
                          className={`w-full p-4 sm:p-5 border-2 rounded-xl flex items-center gap-3.5 text-left font-semibold text-sm sm:text-base transition-all ${
                            isSelectedCorrect
                              ? 'border-emerald-400 bg-emerald-950/45 text-emerald-100 shadow-[0_0_20px_rgba(16,185,129,0.2)]'
                              : isErr
                              ? 'border-rose-500 bg-rose-950/45 text-rose-200'
                              : interpStatus === 'success'
                              ? 'border-slate-800 bg-slate-900/40 text-slate-500 opacity-50 pointer-events-none'
                              : 'border-slate-700/80 bg-slate-900/80 text-slate-100 hover:border-cyan-400/70 hover:bg-slate-800/80'
                          }`}
                        >
                          <div
                            className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                              isSelectedCorrect
                                ? 'border-emerald-400 bg-emerald-400/20'
                                : 'border-slate-600'
                            }`}
                          >
                            {isSelectedCorrect && (
                              <div className="w-2.5 h-2.5 bg-emerald-400 rounded-full" />
                            )}
                          </div>
                          <span>{item.label}</span>
                        </motion.button>
                      );
                    })}
                  </div>

                  <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 min-h-[3.5rem]">
                    <AnimatePresence>
                      {interpStatus === 'error' && (
                        <motion.div
                          initial={{ opacity: 0, x: -12 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0 }}
                          className="text-rose-200 flex items-center gap-3 font-semibold bg-rose-950/60 px-4 py-3 rounded-xl border border-rose-500/40 text-xs sm:text-sm"
                        >
                          <Icon name="x" className="w-4 h-4 text-rose-400 shrink-0" />
                          <div>
                            Not quite!{' '}
                            <span className="font-normal text-rose-200/85 block">
                              Perhatikan kembali hasil pada laporan sebelumnya.
                            </span>
                          </div>
                        </motion.div>
                      )}
                      {interpStatus === 'success' && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.94 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="text-emerald-200 font-bold bg-emerald-950/60 px-4 py-3 rounded-xl border border-emerald-500/40 flex items-center gap-2.5 text-xs sm:text-sm"
                        >
                          <Icon name="check" className="w-4 h-4 text-emerald-400 shrink-0" />
                          Interpretasi tepat! Lanjut ke evaluasi akhir.
                        </motion.div>
                      )}
                    </AnimatePresence>
                    <motion.button
                      onClick={nextStep}
                      disabled={interpStatus !== 'success'}
                      className={`inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl font-black text-sm sm:ml-auto transition-all ${
                        interpStatus === 'success'
                          ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-[0_0_20px_rgba(6,182,212,0.25)]'
                          : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                      }`}
                    >
                      SUBMIT
                      <Icon name="arrowRight" className="w-4 h-4" />
                    </motion.button>
                  </div>
                </WindowFrame>
              )}

              {/* STEP 7: POST-TEST */}
              {step === 7 && (
                <motion.div
                  key="step7"
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-full"
                >
                  {!quizStarted && (
                    <WindowFrame title="Post-Test (Evaluasi Akhir)" stepLabel="EVALUASI">
                      <div className="text-center py-8 sm:py-12">
                        <div className="w-16 h-16 mx-auto rounded-2xl bg-cyan-500/15 border border-cyan-400/40 text-cyan-300 flex items-center justify-center mb-6">
                          <Icon name="clipboard" className="w-8 h-8" />
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-black text-white mb-3 uppercase tracking-tight">
                          Saatnya Evaluasi
                        </h2>
                        <p className="text-slate-400 text-sm sm:text-base max-w-md mx-auto mb-8 leading-relaxed">
                          Mari uji pemahaman Anda dengan 5 pertanyaan pilihan ganda seputar deteksi HPV.
                        </p>
                        <motion.button
                          whileHover={{ scale: 1.04 }}
                          whileTap={{ scale: 0.96 }}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-cyan-500 hover:bg-cyan-400 text-slate-950 px-8 py-3.5 rounded-xl font-black shadow-[0_0_25px_rgba(6,182,212,0.3)] transition-colors text-sm uppercase"
                          onClick={() => {
                            playClick();
                            setQuizStarted(true);
                          }}
                        >
                          Mulai Post-Test
                          <Icon name="arrowRight" className="w-4 h-4" />
                        </motion.button>
                      </div>
                    </WindowFrame>
                  )}

                  {quizStarted && quizStep < postTestQuestions.length && (
                    <WindowFrame
                      title={`Post-Test • Soal ${quizStep + 1} dari 5`}
                      stepLabel={`SKOR: ${quizScore}`}
                    >
                      <div className="mb-5 flex justify-between items-center border-b border-slate-800 pb-3">
                        <span className="bg-cyan-500/15 border border-cyan-400/35 text-cyan-300 font-mono font-bold px-3 py-1 rounded-full text-xs">
                          Pertanyaan {quizStep + 1} / {postTestQuestions.length}
                        </span>
                      </div>

                      <h3 className="font-bold text-base sm:text-xl mb-6 text-white leading-relaxed">
                        {postTestQuestions[quizStep].q}
                      </h3>

                      <div className="space-y-3 mb-8">
                        {postTestQuestions[quizStep].options.map((opt, idx) => {
                          let btnClass =
                            'border-slate-700/80 bg-slate-900/80 text-slate-100 hover:border-cyan-400/70 hover:bg-slate-800/80';
                          if (quizShowFeedback) {
                            if (idx === postTestQuestions[quizStep].answer)
                              btnClass = 'border-emerald-400 bg-emerald-950/50 text-emerald-100';
                            else if (idx === quizSelectedOption)
                              btnClass = 'border-rose-500 bg-rose-950/50 text-rose-200';
                            else btnClass = 'border-slate-800 bg-slate-900/40 text-slate-500 opacity-50';
                          } else if (quizSelectedOption === idx) {
                            btnClass = 'border-cyan-400 bg-cyan-950/50 text-white ring-2 ring-cyan-400/25';
                          }

                          return (
                            <button
                              key={idx}
                              onClick={() => {
                                if (!quizShowFeedback) {
                                  playClick();
                                  setQuizSelectedOption(idx);
                                }
                              }}
                              className={`w-full p-4 border-2 rounded-xl flex items-center gap-3.5 text-left font-medium text-sm sm:text-base transition-all ${btnClass}`}
                            >
                              <div
                                className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                                  quizShowFeedback && idx === postTestQuestions[quizStep].answer
                                    ? 'border-emerald-400 bg-emerald-500 text-slate-950'
                                    : quizShowFeedback && idx === quizSelectedOption
                                    ? 'border-rose-400 bg-rose-500 text-white'
                                    : quizSelectedOption === idx
                                    ? 'border-cyan-400 bg-cyan-400/25'
                                    : 'border-slate-600'
                                }`}
                              >
                                {quizShowFeedback && idx === postTestQuestions[quizStep].answer && (
                                  <Icon name="check" className="w-3.5 h-3.5" />
                                )}
                                {quizShowFeedback &&
                                  idx === quizSelectedOption &&
                                  idx !== postTestQuestions[quizStep].answer && (
                                    <Icon name="x" className="w-3.5 h-3.5" />
                                  )}
                              </div>
                              <span>{opt}</span>
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex justify-end pt-4 border-t border-slate-800">
                        {!quizShowFeedback ? (
                          <motion.button
                            whileHover={quizSelectedOption !== null ? { scale: 1.03 } : {}}
                            onClick={() => {
                              setQuizShowFeedback(true);
                              if (quizSelectedOption === postTestQuestions[quizStep].answer) {
                                playSuccess();
                                setQuizScore((prev) => prev + 1);
                              } else {
                                playError();
                              }
                            }}
                            disabled={quizSelectedOption === null}
                            className={`w-full sm:w-auto px-8 py-3 rounded-xl font-black text-sm transition-all ${
                              quizSelectedOption !== null
                                ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-[0_0_20px_rgba(6,182,212,0.25)]'
                                : 'bg-slate-800 text-slate-500 border border-slate-700 cursor-not-allowed'
                            }`}
                          >
                            CEK JAWABAN
                          </motion.button>
                        ) : (
                          <motion.button
                            whileHover={{ scale: 1.03 }}
                            onClick={() => {
                              playClick();
                              setQuizShowFeedback(false);
                              setQuizSelectedOption(null);
                              setQuizStep((prev) => prev + 1);
                            }}
                            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-8 py-3 rounded-xl font-black text-sm bg-cyan-500 hover:bg-cyan-400 text-slate-950 shadow-lg"
                          >
                            {quizStep === 4 ? 'LIHAT HASIL AKHIR' : 'SOAL BERIKUTNYA'}
                            <Icon name="arrowRight" className="w-4 h-4" />
                          </motion.button>
                        )}
                      </div>
                    </WindowFrame>
                  )}

                  {quizStarted && quizStep === postTestQuestions.length && (
                    <WindowFrame title="Post-Test (Selesai)" stepLabel="HASIL AKHIR">
                      <div className="text-center py-8 sm:py-10">
                        <div
                          className={`w-16 h-16 mx-auto rounded-2xl border flex items-center justify-center mb-5 ${
                            quizScore >= 3
                              ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300'
                              : 'bg-amber-500/15 border-amber-400/50 text-amber-300'
                          }`}
                        >
                          <Icon name="award" className="w-8 h-8" />
                        </div>
                        <h2 className="text-2xl sm:text-3xl font-black text-white mb-2 uppercase">
                          Post-Test Selesai
                        </h2>
                        <p className="text-slate-400 text-sm sm:text-base mb-8">
                          Berikut adalah skor akhir evaluasi Anda:
                        </p>

                        <div className="w-32 h-32 mx-auto bg-slate-950 border-4 border-cyan-500/50 rounded-full flex flex-col items-center justify-center mb-6 shadow-[0_0_30px_rgba(6,182,212,0.2)]">
                          <span className="text-4xl font-black text-cyan-300 tabular-nums">
                            {quizScore}
                          </span>
                          <span className="text-xs font-mono font-bold text-slate-400 border-t border-slate-700 pt-1 w-12 text-center mt-1">
                            5
                          </span>
                        </div>

                        {quizScore === 5 && (
                          <p className="text-emerald-300 font-bold mb-8 text-base sm:text-lg">
                            Sempurna! Anda sangat memahami materi deteksi HPV.
                          </p>
                        )}
                        {quizScore >= 3 && quizScore < 5 && (
                          <p className="text-cyan-300 font-bold mb-8 text-base sm:text-lg">
                            Kerja bagus! Pemahaman Anda sudah cukup baik.
                          </p>
                        )}
                        {quizScore < 3 && (
                          <p className="text-amber-300 font-bold mb-8 text-base sm:text-lg">
                            Jangan menyerah! Coba ulangi simulasi untuk memahami lebih dalam.
                          </p>
                        )}

                        <div className="flex flex-col sm:flex-row justify-center gap-3">
                          <motion.button
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={nextStep}
                            className="inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 px-7 py-3 rounded-xl font-black text-sm shadow-[0_0_25px_rgba(16,185,129,0.3)]"
                          >
                            Lihat Penutup &amp; Ucapan Terima Kasih
                            <Icon name="arrowRight" className="w-4 h-4" />
                          </motion.button>
                          <motion.button
                            whileHover={{ scale: 1.03 }}
                            whileTap={{ scale: 0.97 }}
                            onClick={() => {
                              playClick();
                              resetApp();
                            }}
                            className="inline-flex items-center justify-center gap-2 bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white px-7 py-3 rounded-xl font-bold text-sm"
                          >
                            <Icon name="refresh" className="w-4 h-4" />
                            Ulangi Materi
                          </motion.button>
                        </div>
                      </div>
                    </WindowFrame>
                  )}
                </motion.div>
              )}

              {/* STEP 8: OUTRO & UCAPAN TERIMA KASIH MODE MATERI */}
              {step === 8 && (
                <motion.div
                  key="step8"
                  initial={{ opacity: 0, scale: 0.96, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.96, y: -12 }}
                  className="relative overflow-hidden rounded-2xl border border-cyan-500/40 bg-[#0c1526]/95 shadow-[0_20px_60px_rgba(0,0,0,0.6)] p-6 sm:p-10 text-center"
                >
                  <img
                    src="/rs-forensik.png"
                    alt=""
                    className="absolute inset-0 w-full h-full object-cover opacity-20 pointer-events-none"
                  />
                  <div className="absolute inset-0 bg-gradient-to-b from-[#071122]/80 via-[#0c1526]/92 to-[#070d19] pointer-events-none" />

                  <div className="relative z-10 max-w-2xl mx-auto flex flex-col items-center">
                    <motion.div
                      initial={{ scale: 0.7, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: 'spring', bounce: 0.45 }}
                      className="inline-flex items-center gap-2 bg-emerald-500/15 border border-emerald-400/50 text-emerald-300 px-4 py-1.5 rounded-full text-[11px] font-mono font-bold tracking-[0.18em] uppercase mb-5"
                    >
                      MODULE COMPLETED • EDUKASI HPV DNA
                    </motion.div>

                    {/* Logo UNJANI */}
                    <motion.div
                      initial={{ y: -12, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.12 }}
                      className="relative mb-5"
                    >
                      <div className="absolute inset-0 rounded-full bg-cyan-400/25 blur-xl" />
                      <div className="relative w-20 h-20 bg-white/95 rounded-full p-2.5 shadow-2xl ring-4 ring-cyan-400/40 flex items-center justify-center">
                        <img
                          src="/logo_unjani.png"
                          alt="Logo UNJANI"
                          className="w-full h-full object-contain"
                        />
                      </div>
                    </motion.div>

                    <motion.h2
                      initial={{ y: 12, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.2 }}
                      className="text-3xl sm:text-4xl font-black tracking-tight mb-3 bg-gradient-to-r from-white via-cyan-100 to-emerald-200 bg-clip-text text-transparent"
                    >
                      Terima Kasih Telah Belajar!
                    </motion.h2>

                    <motion.p
                      initial={{ y: 12, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.28 }}
                      className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl mb-6"
                    >
                      Terima kasih telah menyelesaikan seluruh rangkaian modul{' '}
                      <strong className="text-white">Edukasi Deteksi HPV DNA</strong>. Semoga
                      pembelajaran ini menambah wawasan mengenai pentingnya deteksi dini kanker
                      serviks, vaksinasi HPV, serta peran strategis{' '}
                      <strong className="text-cyan-300">
                        Ahli Teknologi Laboratorium Medis (ATLM)
                      </strong>{' '}
                      dalam pemeriksaan molekuler berbasis PCR.
                    </motion.p>

                    {/* Ringkasan Modul & Skor */}
                    <motion.div
                      initial={{ y: 15, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.36 }}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-xl mb-6 text-left"
                    >
                      <div className="bg-slate-900/90 border border-cyan-500/35 rounded-xl p-4 flex items-center justify-between">
                        <div>
                          <p className="text-[10px] font-mono font-bold text-cyan-400 uppercase">
                            Modul Pembelajaran
                          </p>
                          <p className="text-sm font-black text-white">Deteksi HPV DNA (PCR)</p>
                          <p className="text-[11px] text-slate-400">Pra-Analitik hingga Interpretasi</p>
                        </div>
                        <span className="text-xs font-black text-emerald-300 bg-emerald-950/90 border border-emerald-500/40 px-2.5 py-1 rounded-full shrink-0">
                          ✓ TUNTAS
                        </span>
                      </div>

                      <div className="bg-slate-900/90 border border-emerald-500/35 rounded-xl p-4 flex items-center justify-between">
                        <div>
                          <p className="text-[10px] font-mono font-bold text-emerald-400 uppercase">
                            Evaluasi Post-Test
                          </p>
                          <p className="text-sm font-black text-white">Skor Akhir Anda</p>
                          <p className="text-[11px] text-slate-400">
                            {quizScore >= 4
                              ? 'Pemahaman sangat baik'
                              : quizScore >= 3
                              ? 'Pemahaman sudah baik'
                              : 'Dapat diulang kapan saja'}
                          </p>
                        </div>
                        <span className="text-lg font-black font-mono text-cyan-300 bg-slate-950 border border-cyan-500/40 px-3 py-1 rounded-lg shrink-0">
                          {quizScore}/5
                        </span>
                      </div>
                    </motion.div>

                    {/* Panel Apresiasi & Kredit */}
                    <motion.div
                      initial={{ y: 15, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.45 }}
                      className="w-full max-w-xl bg-slate-950/90 border border-slate-700/80 rounded-2xl p-5 mb-7 space-y-3 text-xs sm:text-sm"
                    >
                      <p className="text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-cyan-400">
                        Apresiasi &amp; Tim Penyusun
                      </p>
                      <div>
                        <p className="text-[11px] uppercase tracking-wider text-slate-500 font-bold">
                          Dosen Pembimbing
                        </p>
                        <p className="text-slate-200 font-semibold mt-0.5">
                          Dr. Patricia Gita Naully, S.Si., M.Si &amp; Fini Ainun Qolbi Wasdili, S.Si., M.Si
                        </p>
                      </div>
                      <div className="border-t border-slate-800 pt-3">
                        <p className="text-[11px] uppercase tracking-wider text-slate-500 font-bold">
                          Tim Penyusun
                        </p>
                        <p className="text-slate-200 font-semibold mt-0.5">
                          Ai Carwanti G • Fauziah Nurjanah • Nur Fitri Angriyani • Siti Nur Rahma • Siti Sipa Awaliah
                        </p>
                      </div>
                    </motion.div>

                    {/* Tombol Navigasi Akhir */}
                    <motion.div
                      initial={{ y: 12, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      transition={{ delay: 0.55 }}
                      className="flex flex-col sm:flex-row justify-center gap-3 w-full sm:w-auto"
                    >
                      <motion.button
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => {
                          playClick();
                          window.scrollTo({ top: 0, behavior: 'smooth' });
                          setMode('game');
                        }}
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-black text-sm shadow-[0_0_25px_rgba(251,191,36,0.3)]"
                      >
                        Lanjut ke Mode Games
                        <Icon name="arrowRight" className="w-4 h-4" />
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => {
                          playClick();
                          resetApp();
                        }}
                        className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-bold text-sm"
                      >
                        <Icon name="refresh" className="w-4 h-4" />
                        Ulangi Materi
                      </motion.button>
                      <motion.button
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.96 }}
                        onClick={() => {
                          playClick();
                          setMode('menu');
                        }}
                        className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-bold text-sm"
                      >
                        Menu Utama
                      </motion.button>
                    </motion.div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}
      </main>

      {/* === FOOTER WATERMARK (PALING BAWAH) === */}
      <footer className="w-full bg-[#060b14]/95 border-t border-slate-800/90 text-slate-300 px-5 py-5 z-20">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="w-12 h-12 bg-white/95 rounded-full p-1.5 flex items-center justify-center shadow ring-2 ring-slate-700/70 shrink-0">
            <img src="/logo_unjani.png" alt="Logo" className="w-full h-full object-contain" />
          </div>

          <div className="text-xs sm:text-sm space-y-1 leading-relaxed text-left">
            <p>
              <span className="text-slate-500 font-semibold">Dosen pembimbing:</span> Dr. Patricia Gita Naully, S.Si., M.Si &amp; Fini Ainun Qolbi Wasdili, S.Si., M.Si
            </p>
            <p>
              <span className="text-slate-500 font-semibold">Tim:</span> Ai Carwanti G, Fauziah Nurjanah, Nur Fitri Angriyani, Siti Nur Rahma, Siti Sipa Awaliah
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}