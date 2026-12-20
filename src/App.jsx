import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';

export default function App() {
  const [step, setStep] = useState(0);

  // States Interaksi Simulasi
  const [sampleStatus, setSampleStatus] = useState(null);
  const [errorId, setErrorId] = useState(null);
  const [targetStatus, setTargetStatus] = useState(null);

  const [activeProcess, setActiveProcess] = useState(null);
  const [visitedProcesses, setVisitedProcesses] = useState([]);

  const [isResultOpen, setIsResultOpen] = useState(false);
  const [interpStatus, setInterpStatus] = useState(null);

  // States Khusus Post-Test
  const [quizStarted, setQuizStarted] = useState(false);
  const [quizStep, setQuizStep] = useState(0);
  const [quizScore, setQuizScore] = useState(0);
  const [quizSelectedOption, setQuizSelectedOption] = useState(null);
  const [quizShowFeedback, setQuizShowFeedback] = useState(false);

  // Data Soal Post-Test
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

  // Navigasi
  const nextStep = () => {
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
      setErrorId(id);
      setStatus('error');
      setTimeout(() => setErrorId(null), 500);
    } else {
      setStatus('success');
      setErrorId(null);
    }
  };

  // Data Proses Lab
  const labProcesses = [
    {
      id: 1,
      icon: '🥢',
      title: '1. Swab Serviks (Preparasi)',
      desc: 'Penerimaan & Verifikasi Sampel: Sampel usapan serviks yang dibawa dalam cairan khusus diterima oleh lab. Di tahap ini, ATLM memastikan data pasien sesuai dan cairan sampel tidak kotor. Sampel wajib dijaga pada suhu dingin (2–8°C) agar materi genetik (DNA) virus di dalamnya tetap utuh dan tidak rusak sebelum diperiksa.',
    },
    {
      id: 2,
      icon: '🧪',
      title: '2. Ekstraksi DNA',
      desc: 'Isolasi & Pemurnian: Ini adalah tahap untuk "memancing" DNA virus keluar. Sel-sel sampel akan dipecah menggunakan cairan kimia khusus. Setelah DNA keluar, sampel dicuci berulang kali untuk membuang lemak, protein, atau kotoran sel lainnya. Hasil akhirnya adalah cairan berisi untaian DNA murni yang bersih dan berkualitas tinggi.',
    },
    {
      id: 3,
      icon: '🖨',
      title: '3. Amplifikasi (PCR)',
      desc: 'Penggandaan DNA: DNA hasil ekstraksi jumlahnya masih terlalu sedikit untuk dideteksi. Sampel kemudian dicampur cairan reagen dan dimasukkan ke mesin PCR. Mesin ini akan melakukan pemanasan dan pendinginan secara berulang (seperti mesin fotokopi), menggandakan target DNA virus HPV hingga menjadi jutaan salinan.',
    },
    {
      id: 4,
      icon: '💻',
      title: '4. Deteksi Real-Time',
      desc: 'Pembacaan Sinyal Cahaya: Bersamaan dengan proses penggandaan, mesin menembakkan sinar optik khusus. Jika ada DNA virus, zat pendar (fluoresensi) di dalam tabung akan menyala dan ditangkap oleh sensor mesin secara langsung (real-time). Jika pendaran cahaya ini melewati batas ambang tertentu, maka grafik akan naik menandakan virus terdeteksi.',
    },
    {
      id: 5,
      icon: '📄',
      title: '5. Output Hasil',
      desc: 'Validasi & Pelaporan: Sebelum mencetak hasil, ATLM wajib meneliti grafik kurva dari mesin untuk memastikan tidak ada kesalahan alat (validasi kontrol). Setelah dipastikan akurat, hasil dirilis untuk dokter. Laporan ini bisa membedakan apakah pasien positif terkena HPV tipe risiko tinggi (seperti tipe 16 & 18 penyebab kanker) atau tidak.',
    },
  ];

  const handleProcessClick = (id) => {
    setActiveProcess(id);
    if (!visitedProcesses.includes(id)) {
      setVisitedProcesses([...visitedProcesses, id]);
    }
  };

  // Efek Confetti untuk Skor Kuis Bagus
  useEffect(() => {
    if (step === 7 && quizStarted && quizStep === 5 && quizScore >= 3) {
      confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
    }
  }, [step, quizStarted, quizStep, quizScore]);

  // Komponen Jendela Utama (Mobile-Friendly)
  const WindowFrame = ({ children, title = '' }) => (
    <motion.div
      initial={{ opacity: 0, y: 30, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: -30, scale: 0.96 }}
      transition={{ duration: 0.35, type: 'spring', bounce: 0.25 }}
      className="bg-white rounded-xl shadow-2xl overflow-hidden border border-slate-300 w-full max-w-4xl mx-auto"
    >
      <div className="bg-slate-600 px-4 py-2.5 flex items-center gap-2 shadow-sm">
        <div className="flex gap-1.5 shrink-0">
          <div className="w-3 h-3 rounded-full bg-red-400"></div>
          <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
          <div className="w-3 h-3 rounded-full bg-green-400"></div>
        </div>
        <div className="flex-1 text-center text-white/90 text-xs font-semibold tracking-wider truncate px-2">
          {title}
        </div>
      </div>
      <div className="p-4 sm:p-6 md:p-8">{children}</div>
    </motion.div>
  );

  return (
    <div className="min-h-screen bg-[#1e293b] font-sans text-slate-800 flex flex-col justify-between relative overflow-x-hidden">
      {/* Ornamen Background */}
      <div className="fixed top-10 left-4 text-white/5 text-7xl md:text-9xl pointer-events-none z-0">🔬</div>
      <div className="fixed bottom-24 right-4 text-white/5 text-7xl md:text-9xl pointer-events-none z-0">🧬</div>

      {/* === KONTEN UTAMA === */}
      <main className="flex-1 flex items-center justify-center p-3 sm:p-4 py-8 z-10 w-full">
        <AnimatePresence mode="wait">
          {/* 1. Halaman Awal */}
          {step === 0 && (
            <motion.div
              key="step0"
              initial={{ opacity: 0, scale: 0.85 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.1 }}
              className="relative text-center w-full max-w-2xl mx-auto z-10 pt-10"
            >
              <motion.div
                animate={{ rotate: [-2, 4, -2] }}
                transition={{ repeat: Infinity, duration: 4 }}
                className="inline-block sm:absolute sm:-top-8 sm:right-0 md:-right-6 mb-6 sm:mb-0 bg-amber-200 text-amber-900 px-4 py-2.5 rounded shadow-xl font-bold text-xs sm:text-sm border-2 border-amber-300"
              >
                Media Belajar ATLM 📌
              </motion.div>
              <h1 className="text-4xl sm:text-5xl md:text-7xl font-black text-white mb-4 tracking-tighter leading-tight">
                <span className="text-blue-400">LAB</span> 🔍
                <br />
                INVESTIGATION
              </h1>
              <p className="text-slate-300 mb-8 sm:mb-10 italic text-base sm:text-lg px-2">
                Follow the evidence. Solve the case.
              </p>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={nextStep}
                className="bg-blue-500 border-2 border-blue-400 text-white px-7 py-3.5 sm:px-8 sm:py-4 rounded-full font-bold shadow-[0_0_20px_rgba(59,130,246,0.5)] mx-auto text-base sm:text-lg"
              >
                START INVESTIGATION →
              </motion.button>
            </motion.div>
          )}

          {/* 2. Informasi Pasien */}
          {step === 1 && (
            <WindowFrame key="step1" title="1. Informasi Pasien">
              <div className="flex flex-wrap items-center gap-3 border-b-2 border-slate-200 pb-4 mb-6">
                <span className="bg-blue-100 text-blue-800 border border-blue-200 px-3 py-1 rounded font-black tracking-widest text-xs sm:text-sm">
                  CASE #001
                </span>
                <div>
                  <h2 className="font-bold text-lg sm:text-xl leading-tight">INFORMASI PASIEN</h2>
                  <p className="text-xs sm:text-sm text-slate-500">Baca data pasien dengan seksama.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6 mb-8">
                <div className="flex gap-4 items-start p-4 bg-slate-50 rounded-lg border border-slate-200 shadow-sm">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 bg-white shadow rounded-full flex items-center justify-center text-2xl sm:text-3xl shrink-0">
                    👩🏻
                  </div>
                  <div className="text-xs sm:text-sm space-y-1.5 w-full">
                    <p className="flex">
                      <span className="text-slate-500 w-24 shrink-0">Nama</span>:{' '}
                      <span className="font-bold ml-1">Ny. A</span>
                    </p>
                    <p className="flex">
                      <span className="text-slate-500 w-24 shrink-0">Usia</span>:{' '}
                      <span className="ml-1">28 Tahun</span>
                    </p>
                    <p className="flex">
                      <span className="text-slate-500 w-24 shrink-0">Jenis Kelamin</span>:{' '}
                      <span className="ml-1">Perempuan</span>
                    </p>
                    <p className="flex">
                      <span className="text-slate-500 w-24 shrink-0">Alamat</span>:{' '}
                      <span className="ml-1">-</span>
                    </p>
                  </div>
                </div>

                <div className="bg-red-50 p-4 sm:p-5 rounded-lg border border-red-100 text-xs sm:text-sm shadow-sm">
                  <p className="font-bold mb-2.5 text-red-800 flex items-center gap-2">
                    <span>⚠️</span> Keluhan Utama
                  </p>
                  <ul className="list-disc pl-5 space-y-1 text-red-700">
                    <li>Keputihan tidak normal</li>
                    <li>Pendarahan setelah hubungan seksual</li>
                    <li>Nyeri pada area genital</li>
                  </ul>
                </div>

                <div className="bg-amber-50 p-4 sm:p-5 rounded-lg border border-amber-100 text-xs sm:text-sm shadow-sm">
                  <p className="font-bold mb-2.5 text-amber-800 flex items-center gap-2">
                    <span>📋</span> Riwayat
                  </p>
                  <ul className="list-disc pl-5 space-y-1 text-amber-700">
                    <li>Aktifitas seksual tidak menggunakan alat kontrasepsi</li>
                    <li>Riwayat infeksi menular seksual (-)</li>
                    <li>HPV sebelumnya (-)</li>
                  </ul>
                </div>

                <div className="bg-blue-50 p-4 sm:p-5 rounded-lg border border-blue-100 text-xs sm:text-sm shadow-sm flex flex-col justify-center">
                  <p className="font-bold mb-2 text-blue-800 flex items-center gap-2">
                    <span>📄</span> Surat Pengantar
                  </p>
                  <p className="text-blue-900 font-medium">
                    Pemeriksaan Laboratorium untuk deteksi HPV DNA
                  </p>
                </div>
              </div>

              <div className="flex justify-end">
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  onClick={nextStep}
                  className="w-full sm:w-auto bg-[#1e293b] text-white px-8 py-3 rounded-lg font-bold shadow-lg"
                >
                  NEXT →
                </motion.button>
              </div>
            </WindowFrame>
          )}

          {/* 3. Pilih Sampel */}
          {step === 2 && (
            <WindowFrame key="step2" title="2. Pilih Sampel">
              <div className="mb-4 sm:mb-6 flex flex-wrap items-center gap-2">
                <span className="bg-[#1e293b] text-white px-3 py-1 rounded text-xs sm:text-sm font-bold shadow">
                  STEP 1
                </span>
                <span className="font-black text-lg sm:text-xl uppercase tracking-wide">
                  Choose The Sample
                </span>
              </div>
              <p className="text-slate-500 text-sm sm:text-base mb-6">
                Sampel apa yang harus diambil untuk pemeriksaan ini?
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6 mb-6">
                {[
                  { id: 'darah', icon: '💊', label: 'Darah', isCorrect: false },
                  { id: 'urin', icon: '🫙', label: 'Urin', isCorrect: false },
                  { id: 'swab', icon: '🥢', label: 'Swab Serviks', isCorrect: true },
                ].map((item) => (
                  <motion.button
                    key={item.id}
                    animate={errorId === item.id ? { x: [-10, 10, -10, 10, 0] } : {}}
                    onClick={() => handleCheck(item.isCorrect, item.id, setSampleStatus)}
                    className={`p-5 sm:p-6 border-2 rounded-2xl flex sm:flex-col items-center justify-center gap-4 transition-all ${
                      sampleStatus === 'success' && item.isCorrect
                        ? 'border-green-500 bg-green-50 shadow-md'
                        : errorId === item.id
                        ? 'border-red-500 bg-red-50'
                        : sampleStatus === 'success'
                        ? 'opacity-40 grayscale pointer-events-none'
                        : 'hover:bg-blue-50 border-slate-300'
                    }`}
                  >
                    <div className="text-4xl sm:text-5xl">{item.icon}</div>
                    <span className="font-bold text-base sm:text-lg">{item.label}</span>
                  </motion.button>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 min-h-14">
                <AnimatePresence>
                  {sampleStatus === 'error' && (
                    <motion.div
                      initial={{ opacity: 0, x: -15 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-red-600 flex items-center gap-3 font-bold bg-red-50 px-4 py-3 rounded-lg border border-red-200 text-sm"
                    >
                      <span className="text-lg">❌</span>
                      <div>
                        Not quite!{' '}
                        <span className="font-normal text-xs sm:text-sm block">
                          Sampel ini tidak sesuai. Coba pilih lagi.
                        </span>
                      </div>
                    </motion.div>
                  )}
                  {sampleStatus === 'success' && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-green-700 font-bold bg-green-50 px-4 py-3 rounded-lg border border-green-200 flex items-center gap-3 text-sm"
                    >
                      <span className="text-lg text-green-500">✓</span> Correct!
                    </motion.div>
                  )}
                </AnimatePresence>
                <motion.button
                  onClick={nextStep}
                  disabled={sampleStatus !== 'success'}
                  className={`px-8 py-3 rounded-lg font-bold sm:ml-auto transition-all ${
                    sampleStatus === 'success'
                      ? 'bg-[#1e293b] text-white hover:bg-slate-700'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  NEXT →
                </motion.button>
              </div>
            </WindowFrame>
          )}

          {/* 4. Target Pemeriksaan */}
          {step === 3 && (
            <WindowFrame key="step3" title="3. Target Pemeriksaan">
              <div className="mb-4 sm:mb-6 flex flex-wrap items-center gap-2">
                <span className="bg-[#1e293b] text-white px-3 py-1 rounded text-xs sm:text-sm font-bold shadow">
                  STEP 2
                </span>
                <span className="font-black text-lg sm:text-xl uppercase tracking-wide">
                  What Are We Looking For?
                </span>
              </div>
              <p className="text-slate-500 text-sm sm:text-base mb-6">
                Target apa yang harus dideteksi dari sampel tersebut?
              </p>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mb-6">
                {[
                  { id: 'protein', icon: '🥩', label: 'Protein', isCorrect: false },
                  { id: 'antibodi', icon: '🛡️', label: 'Antibodi', isCorrect: false },
                  { id: 'dna', icon: '🧬', label: 'DNA target HPV', isCorrect: true },
                  { id: 'darah', icon: '🩸', label: 'Sel Darah Merah', isCorrect: false },
                ].map((item) => (
                  <motion.button
                    key={item.id}
                    animate={errorId === item.id ? { x: [-10, 10, -10, 10, 0] } : {}}
                    onClick={() => handleCheck(item.isCorrect, item.id, setTargetStatus)}
                    className={`p-4 sm:p-6 border-2 rounded-xl flex flex-col items-center justify-center gap-2 sm:gap-3 font-bold text-sm sm:text-base transition-all ${
                      targetStatus === 'success' && item.isCorrect
                        ? 'border-green-500 bg-green-50 shadow-md'
                        : errorId === item.id
                        ? 'border-red-500 bg-red-50'
                        : targetStatus === 'success'
                        ? 'opacity-40 grayscale pointer-events-none'
                        : 'border-slate-300 hover:bg-blue-50'
                    }`}
                  >
                    <div className="text-3xl sm:text-4xl">{item.icon}</div>
                    <span className="text-center">{item.label}</span>
                  </motion.button>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 min-h-14">
                <AnimatePresence>
                  {targetStatus === 'error' && (
                    <motion.div
                      initial={{ opacity: 0, x: -15 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-red-600 flex items-center gap-3 font-bold bg-red-50 px-4 py-3 rounded-lg border border-red-200 text-sm"
                    >
                      <span className="text-lg">❌</span>
                      <div>
                        Not quite!{' '}
                        <span className="font-normal text-xs sm:text-sm block">
                          Target kurang tepat. Coba lagi.
                        </span>
                      </div>
                    </motion.div>
                  )}
                  {targetStatus === 'success' && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.9 }}
                      animate={{ opacity: 1, scale: 1 }}
                      className="text-green-700 font-bold bg-green-50 px-4 py-3 rounded-lg border border-green-200 flex items-center gap-3 text-sm"
                    >
                      <span className="text-lg text-green-500">✓</span> Correct!
                    </motion.div>
                  )}
                </AnimatePresence>
                <motion.button
                  onClick={nextStep}
                  disabled={targetStatus !== 'success'}
                  className={`px-8 py-3 rounded-lg font-bold sm:ml-auto transition-all ${
                    targetStatus === 'success'
                      ? 'bg-[#1e293b] text-white hover:bg-slate-700'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  NEXT →
                </motion.button>
              </div>
            </WindowFrame>
          )}

          {/* 5. Proses Lab Interaktif */}
          {step === 4 && (
            <WindowFrame key="step4" title="4. Proses Laboratorium">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="bg-[#1e293b] text-white px-3 py-1 rounded text-xs sm:text-sm font-bold shadow">
                  STEP 3
                </span>
                <span className="font-black text-lg sm:text-xl uppercase tracking-wide">
                  Follow The Lab Process
                </span>
              </div>
              <p className="text-xs sm:text-sm mb-6 font-medium bg-amber-50 text-amber-800 p-3 rounded border border-amber-200">
                👉 <span className="font-bold">Instruksi:</span> Klik setiap tahapan ikon di bawah ini untuk membaca penjelasannya!
              </p>

              <div className="grid grid-cols-2 sm:flex sm:flex-row justify-between items-center gap-3 sm:gap-1 bg-slate-50 p-4 sm:p-6 rounded-2xl border-2 border-slate-200 mb-6">
                {labProcesses.map((item, idx) => (
                  <React.Fragment key={item.id}>
                    <motion.div
                      whileHover={{ scale: 1.06 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => handleProcessClick(item.id)}
                      className={`text-center flex flex-col items-center cursor-pointer p-2.5 rounded-xl transition-all ${
                        idx === 4 ? 'col-span-2 sm:col-span-1' : ''
                      } ${
                        activeProcess === item.id
                          ? 'bg-blue-100 ring-2 ring-blue-400'
                          : visitedProcesses.includes(item.id)
                          ? 'opacity-75'
                          : 'hover:bg-slate-200'
                      }`}
                    >
                      <div
                        className={`text-2xl sm:text-3xl mb-1.5 w-12 h-12 sm:w-14 sm:h-14 rounded-full flex items-center justify-center shadow-md border-2 ${
                          visitedProcesses.includes(item.id)
                            ? 'bg-green-50 border-green-400'
                            : 'bg-white border-slate-100'
                        }`}
                      >
                        {item.icon}
                      </div>
                      <p
                        className={`font-bold text-xs ${
                          activeProcess === item.id ? 'text-blue-700' : 'text-slate-700'
                        }`}
                      >
                        {item.title.split(' ')[1]}
                      </p>
                    </motion.div>
                    {idx < 4 && <div className="text-slate-300 text-xl hidden sm:block">→</div>}
                  </React.Fragment>
                ))}
              </div>

              <div className="min-h-36 mb-6">
                <AnimatePresence mode="wait">
                  {activeProcess ? (
                    <motion.div
                      key={activeProcess}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      className="bg-blue-50 border-l-4 border-blue-500 p-4 sm:p-5 rounded-r shadow-sm flex flex-col justify-center"
                    >
                      <h4 className="font-bold text-blue-900 mb-2 flex items-center gap-2 text-sm sm:text-base">
                        {labProcesses.find((p) => p.id === activeProcess).icon}{' '}
                        {labProcesses.find((p) => p.id === activeProcess).title}
                      </h4>
                      <p className="text-blue-800 text-xs sm:text-sm leading-relaxed">
                        {labProcesses.find((p) => p.id === activeProcess).desc}
                      </p>
                    </motion.div>
                  ) : (
                    <div className="min-h-36 border-2 border-dashed border-slate-300 rounded flex items-center justify-center text-slate-400 text-xs sm:text-sm text-center p-4">
                      (Pilih salah satu tahap di atas untuk melihat detail)
                    </div>
                  )}
                </AnimatePresence>
              </div>

              <div className="flex flex-col sm:flex-row justify-end items-center gap-3 border-t-2 border-slate-100 pt-4">
                {visitedProcesses.length < 5 && (
                  <span className="text-xs font-bold text-red-500 animate-pulse text-center">
                    Baca semua tahap ({visitedProcesses.length}/5) sebelum lanjut!
                  </span>
                )}
                <motion.button
                  onClick={nextStep}
                  disabled={visitedProcesses.length < 5}
                  className={`w-full sm:w-auto px-8 py-3 rounded-lg font-bold transition-all ${
                    visitedProcesses.length === 5
                      ? 'bg-[#1e293b] text-white hover:bg-slate-700'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  NEXT →
                </motion.button>
              </div>
            </WindowFrame>
          )}

          {/* 6. Hasil Amplop */}
          {step === 5 && (
            <WindowFrame key="step5" title="5. Hasil Pemeriksaan">
              <div className="mb-6 flex flex-wrap items-center gap-2">
                <span className="bg-[#1e293b] text-white px-3 py-1 rounded text-xs sm:text-sm font-bold shadow">
                  STEP 4
                </span>
                <span className="font-black text-lg sm:text-xl uppercase tracking-wide">
                  Laboratory Result
                </span>
              </div>

              <div className="flex justify-center mb-8 mt-4 relative min-h-72 py-8 px-4 items-center bg-slate-50 rounded-xl border border-slate-200">
                <AnimatePresence mode="wait">
                  {!isResultOpen ? (
                    <motion.div exit={{ scale: 0, opacity: 0 }} className="text-center">
                      <div className="w-52 sm:w-56 h-32 sm:h-36 bg-[#fcd34d] border-4 border-[#fbbf24] rounded-lg shadow-xl mb-6 mx-auto relative overflow-hidden">
                        <div className="absolute inset-0 border-t-[75px] border-t-[#fde68a] border-l-[105px] border-l-transparent border-r-[105px] border-r-transparent"></div>
                      </div>
                      <motion.button
                        whileHover={{ scale: 1.05 }}
                        onClick={() => setIsResultOpen(true)}
                        className="bg-blue-600 text-white px-7 py-3 rounded-full font-bold shadow-lg text-sm sm:text-base"
                      >
                        📩 OPEN RESULT
                      </motion.button>
                    </motion.div>
                  ) : (
                    <motion.div
                      initial={{ scale: 0.5, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      className="bg-white p-6 sm:p-8 border-2 border-slate-200 rounded-xl shadow-2xl w-full max-w-md relative"
                    >
                      <div className="absolute -top-4 -right-2 sm:-right-3 bg-red-600 text-white font-black text-xs px-3 py-1 rounded shadow transform rotate-12 border border-red-800">
                        CASE STUDY
                      </div>

                      <h3 className="font-black text-center text-base sm:text-lg border-b-2 border-slate-200 pb-3 mb-5">
                        HASIL PEMERIKSAAN
                      </h3>
                      <div className="grid grid-cols-3 gap-y-2.5 text-xs sm:text-sm mb-6 text-slate-700">
                        <span className="text-slate-500 font-medium">Sampel</span>
                        <span className="col-span-2 font-bold text-slate-800">: Swab Serviks</span>
                        <span className="text-slate-500 font-medium">Target</span>
                        <span className="col-span-2 font-bold text-slate-800">: HPV DNA</span>
                      </div>
                      <div className="flex justify-between items-center bg-slate-50 -mx-6 sm:-mx-8 -mb-6 sm:-mb-8 p-5 sm:p-8 rounded-b-xl border-t-2 border-slate-100">
                        <span className="font-bold text-slate-500 text-sm sm:text-base">HASIL:</span>
                        <span className="bg-red-100 text-red-700 px-4 sm:px-5 py-2 rounded-lg font-black text-lg sm:text-xl tracking-widest border-2 border-red-300">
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
                  className={`w-full sm:w-auto px-8 py-3 rounded-lg font-bold ${
                    isResultOpen
                      ? 'bg-[#1e293b] text-white hover:bg-slate-700'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  NEXT →
                </motion.button>
              </div>
            </WindowFrame>
          )}

          {/* 7. Interpretasi */}
          {step === 6 && (
            <WindowFrame key="step6" title="6. Interpretasi">
              <div className="mb-4 flex flex-wrap items-center gap-2">
                <span className="bg-[#1e293b] text-white px-3 py-1 rounded text-xs sm:text-sm font-bold">
                  STEP 5
                </span>
                <span className="font-black text-lg sm:text-xl uppercase tracking-wide">
                  Interpretation
                </span>
              </div>
              <p className="text-slate-500 text-sm sm:text-base mb-6">
                Berdasarkan hasil Positif di tahap sebelumnya, interpretasi medis apa yang paling tepat?
              </p>

              <div className="space-y-3 sm:space-y-4 mb-8">
                {[
                  { id: 'bakteri', label: 'A. Infeksi Bakteri Tertentu', isCorrect: false },
                  { id: 'hpv', label: 'B. Infeksi HPV (Human Papillomavirus)', isCorrect: true },
                  { id: 'parasit', label: 'C. Infeksi Parasit', isCorrect: false },
                  { id: 'negatif', label: 'D. Tidak ditemukan kelainan (Normal)', isCorrect: false },
                ].map((item) => (
                  <motion.div
                    key={item.id}
                    animate={errorId === item.id ? { x: [-10, 10, -10, 10, 0] } : {}}
                    onClick={() => handleCheck(item.isCorrect, item.id, setInterpStatus)}
                    className={`p-4 sm:p-5 border-2 rounded-xl flex items-center gap-3 sm:gap-4 cursor-pointer font-bold text-sm sm:text-base transition-all ${
                      interpStatus === 'success' && item.isCorrect
                        ? 'border-green-500 bg-green-50 shadow-md'
                        : errorId === item.id
                        ? 'border-red-400 bg-red-50 text-red-700'
                        : interpStatus === 'success'
                        ? 'opacity-40 pointer-events-none'
                        : 'hover:bg-blue-50 border-slate-300'
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                        interpStatus === 'success' && item.isCorrect
                          ? 'border-green-500 bg-green-100'
                          : 'border-slate-300'
                      }`}
                    >
                      {interpStatus === 'success' && item.isCorrect && (
                        <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                      )}
                    </div>
                    <span>{item.label}</span>
                  </motion.div>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-4 min-h-14">
                <AnimatePresence>
                  {interpStatus === 'error' && (
                    <motion.div
                      initial={{ opacity: 0, x: -15 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      className="text-red-600 flex items-center gap-3 font-bold bg-red-50 px-4 py-3 rounded-lg border border-red-200 text-sm"
                    >
                      <span className="text-lg">❌</span>
                      <div>
                        Not quite!{' '}
                        <span className="font-normal text-xs sm:text-sm block">
                          Perhatikan kembali hasil di amplop sebelumnya.
                        </span>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
                <motion.button
                  onClick={nextStep}
                  disabled={interpStatus !== 'success'}
                  className={`px-8 py-3 rounded-lg font-bold sm:ml-auto transition-all ${
                    interpStatus === 'success'
                      ? 'bg-[#1e293b] text-white hover:bg-slate-700'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  SUBMIT →
                </motion.button>
              </div>
            </WindowFrame>
          )}

          {/* 8. Post Test */}
          {step === 7 && (
            <motion.div
              key="step7"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full max-w-4xl mx-auto z-10"
            >
              {!quizStarted && (
                <WindowFrame title="7. Post-Test (Evaluasi Akhir)">
                  <div className="text-center py-8 sm:py-12">
                    <div className="text-6xl sm:text-7xl mb-6">📝</div>
                    <h2 className="text-2xl sm:text-3xl font-black text-slate-800 mb-4 uppercase">
                      Saatnya Evaluasi!
                    </h2>
                    <p className="text-slate-500 text-sm sm:text-base max-w-md mx-auto mb-8">
                      Mari uji pemahaman Anda dengan 5 pertanyaan pilihan ganda seputar deteksi HPV.
                    </p>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className="w-full sm:w-auto bg-blue-600 text-white px-8 py-3 rounded-lg font-bold shadow-lg hover:bg-blue-700 transition-all"
                      onClick={() => setQuizStarted(true)}
                    >
                      MULAI POST-TEST ➔
                    </motion.button>
                  </div>
                </WindowFrame>
              )}

              {quizStarted && quizStep < postTestQuestions.length && (
                <WindowFrame title={`7. Post-Test - Soal ${quizStep + 1} dari 5`}>
                  <div className="mb-5 flex justify-between items-center border-b-2 border-slate-100 pb-3">
                    <span className="bg-indigo-100 text-indigo-800 font-bold px-3 py-1 rounded text-xs sm:text-sm">
                      Pertanyaan {quizStep + 1}
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-slate-400">
                      Skor Sementara: {quizScore}
                    </span>
                  </div>

                  <h3 className="font-bold text-base sm:text-xl mb-6 text-slate-800 leading-relaxed">
                    {postTestQuestions[quizStep].q}
                  </h3>

                  <div className="space-y-3 mb-8">
                    {postTestQuestions[quizStep].options.map((opt, idx) => {
                      let btnClass = 'border-slate-300 hover:bg-slate-50';
                      if (quizShowFeedback) {
                        if (idx === postTestQuestions[quizStep].answer)
                          btnClass = 'border-green-500 bg-green-50 text-green-800';
                        else if (idx === quizSelectedOption)
                          btnClass = 'border-red-500 bg-red-50 text-red-800';
                        else btnClass = 'border-slate-200 opacity-50';
                      } else if (quizSelectedOption === idx) {
                        btnClass = 'border-blue-500 bg-blue-50 ring-2 ring-blue-200';
                      }

                      return (
                        <div
                          key={idx}
                          onClick={() => !quizShowFeedback && setQuizSelectedOption(idx)}
                          className={`p-3.5 sm:p-4 border-2 rounded-xl flex items-center gap-3 sm:gap-4 cursor-pointer font-medium text-sm sm:text-base transition-all ${btnClass}`}
                        >
                          <div
                            className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ${
                              quizShowFeedback && idx === postTestQuestions[quizStep].answer
                                ? 'border-green-500 bg-green-500'
                                : quizShowFeedback && idx === quizSelectedOption
                                ? 'border-red-500 bg-red-500'
                                : quizSelectedOption === idx
                                ? 'border-blue-500 bg-blue-500'
                                : 'border-slate-300'
                            }`}
                          >
                            {quizShowFeedback && idx === postTestQuestions[quizStep].answer && (
                              <span className="text-white text-xs">✓</span>
                            )}
                            {quizShowFeedback &&
                              idx === quizSelectedOption &&
                              idx !== postTestQuestions[quizStep].answer && (
                                <span className="text-white text-xs">✗</span>
                              )}
                          </div>
                          <span>{opt}</span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="flex justify-end pt-4 border-t-2 border-slate-100">
                    {!quizShowFeedback ? (
                      <motion.button
                        whileHover={quizSelectedOption !== null ? { scale: 1.03 } : {}}
                        onClick={() => {
                          setQuizShowFeedback(true);
                          if (quizSelectedOption === postTestQuestions[quizStep].answer)
                            setQuizScore((prev) => prev + 1);
                        }}
                        disabled={quizSelectedOption === null}
                        className={`w-full sm:w-auto px-8 py-3 rounded-lg font-bold transition-all ${
                          quizSelectedOption !== null
                            ? 'bg-blue-600 text-white hover:bg-blue-700'
                            : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                        }`}
                      >
                        CEK JAWABAN
                      </motion.button>
                    ) : (
                      <motion.button
                        whileHover={{ scale: 1.03 }}
                        onClick={() => {
                          setQuizShowFeedback(false);
                          setQuizSelectedOption(null);
                          setQuizStep((prev) => prev + 1);
                        }}
                        className="w-full sm:w-auto px-8 py-3 rounded-lg font-bold bg-[#1e293b] text-white hover:bg-slate-700 shadow-lg"
                      >
                        {quizStep === 4 ? 'LIHAT HASIL AKHIR →' : 'SOAL BERIKUTNYA →'}
                      </motion.button>
                    )}
                  </div>
                </WindowFrame>
              )}

              {quizStarted && quizStep === postTestQuestions.length && (
                <WindowFrame title="7. Post-Test (Selesai)">
                  <div className="text-center py-8 sm:py-10">
                    <div className="text-6xl sm:text-7xl mb-6">{quizScore >= 3 ? '🎉' : '💪'}</div>
                    <h2 className="text-2xl sm:text-3xl font-black text-slate-800 mb-2 uppercase">
                      Post-Test Selesai!
                    </h2>
                    <p className="text-slate-500 text-sm sm:text-base mb-8">
                      Berikut adalah skor akhir Anda:
                    </p>

                    <div className="w-28 h-28 sm:w-32 sm:h-32 mx-auto bg-slate-50 border-4 border-slate-200 rounded-full flex flex-col items-center justify-center mb-6 shadow-inner">
                      <span className="text-3xl sm:text-4xl font-black text-blue-600">{quizScore}</span>
                      <span className="text-xs sm:text-sm font-bold text-slate-400 border-t-2 border-slate-200 pt-1 w-12 text-center mt-1">
                        5
                      </span>
                    </div>

                    {quizScore === 5 && (
                      <p className="text-green-600 font-bold mb-8 text-base sm:text-lg">
                        Sempurna! Anda sangat memahami materi deteksi HPV.
                      </p>
                    )}
                    {quizScore >= 3 && quizScore < 5 && (
                      <p className="text-blue-600 font-bold mb-8 text-base sm:text-lg">
                        Kerja bagus! Pemahaman Anda sudah cukup baik.
                      </p>
                    )}
                    {quizScore < 3 && (
                      <p className="text-amber-600 font-bold mb-8 text-base sm:text-lg">
                        Jangan menyerah! Coba ulangi simulasi untuk memahami lebih dalam.
                      </p>
                    )}

                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={resetApp}
                      className="w-full sm:w-auto border-2 border-[#1e293b] bg-[#1e293b] text-white px-8 py-3 rounded-lg font-bold hover:bg-slate-700 transition-all shadow-lg"
                    >
                      ↺ KEMBALI KE BERANDA AWAL
                    </motion.button>
                  </div>
                </WindowFrame>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* === FOOTER WATERMARK (PALING BAWAH) === */}
      <footer className="w-full bg-[#0f172a]/90 border-t border-slate-700/70 text-slate-300 px-5 py-5 z-20">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-start sm:items-center gap-4">
          {/* Logo: Taruh file logo_unjani.png di dalam folder public/ */}
          <div className="w-12 h-12 bg-white rounded-full p-1.5 flex items-center justify-center shadow shrink-0">
            <img src="/logo_unjani.png" alt="Logo" className="w-full h-full object-contain" />
          </div>

          {/* Teks Credit: Tinggal ubah isinya di sini */}
          <div className="text-xs sm:text-sm space-y-1 leading-relaxed text-left">
            <p>
              <span className="text-slate-400 font-semibold">Dosen:</span> Dr. Patricia Gita Naully, S.Si., M.si
            </p>
            <p>
              <span className="text-slate-400 font-semibold">Tim:</span> Ai Carwanti G, Fauziah Nurjanah, Nur Fitri Angriyani, Siti Nur Rahma, Siti Sipa Awaliah
            </p>
            <p>
              <span className="text-slate-400 font-semibold">Developer:</span> Reysya Andika 
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}