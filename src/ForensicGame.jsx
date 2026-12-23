import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, Reorder } from 'framer-motion';
import confetti from 'canvas-confetti';
import {
  playClick,
  playClueFound,
  playSuccess,
  playError,
  playRadar,
  playDroplet,
  playPcrBeep,
  playCaseSolved,
  isSoundMuted,
  toggleSoundMute,
} from './soundFx';

const STORAGE_LVL1_KEY = 'mystery_lab_level1_solved';
const STORAGE_LVL2_KEY = 'mystery_lab_level2_solved';

// === DIALOG EPILOG OUTRO ===
const OUTRO_DIALOGUES = [
  {
    speaker: 'Inspektur Raka',
    role: 'Detektif Kriminal',
    side: 'left',
    text: 'Dua kasus besar berhasil ditutup dengan bukti yang tidak terbantahkan. Mulai dari identifikasi korban kecelakaan pesawat hingga mengungkap dalang pembunuhan tengah malam.',
  },
  {
    speaker: 'Dr. Maya',
    role: 'Kepala Lab Forensik',
    side: 'right',
    text: 'Kamu baru saja merasakan langsung peran vital seorang ATLM di dunia nyata. Ketelitian saat olah sampel, ekstraksi, PCR, dan pembacaan profil DNA mampu menyuarakan kebenaran saat saksi mata tak lagi ada.',
  },
  {
    speaker: 'Inspektur Raka',
    role: 'Detektif Kriminal',
    side: 'left',
    text: 'Terima kasih atas kerja keras dan dedikasimu, Investigator. Terus asah ketajaman analisismu—karena setiap jejak kecil selalu menyimpan jawaban besar.',
  },
];

// === DATA 2 LEVEL KASUS ===
const LEVELS = {
  1: {
    id: 1,
    code: 'CASE #001',
    title: 'Kecelakaan Pesawat',
    subtitle: 'The Unknown Victim',
    thumb: '/crash.png',
    tkpImg: '/crash.png',
    hasVideoIntro: true,
    videoSrc: '/kecelakaan-pesawat.mp4',
    videoBadge: 'REKAMAN KEJADIAN • SEKTOR SELATAN',
    shortDesc:
      'Evakuasi kecelakaan pesawat di sektor selatan. Identifikasi korban tak dikenal lewat analisis DNA gigi dan tulang.',
    introDialogues: [
      {
        speaker: 'Inspektur Raka',
        role: 'Tim Evakuasi',
        side: 'left',
        text: 'Rekaman tadi memperlihatkan betapa parahnya benturan di sektor selatan. Kami menemukan beberapa bagian tubuh korban, namun identitasnya belum diketahui.',
      },
      {
        speaker: 'Dr. Maya',
        role: 'Kepala Lab Forensik',
        side: 'right',
        text: 'Tugasmu adalah mencari 6 barang bukti langsung di lokasi kecelakaan, membawanya ke Lab Forensik untuk analisis DNA, lalu mencocokkannya dengan data 3 keluarga pelapor.',
      },
      {
        speaker: 'Inspektur Raka',
        role: 'Tim Evakuasi',
        side: 'left',
        text: 'Buka Tablet Investigasi sekarang. Klik langsung objek barang bukti pada gambar TKP secepat mungkin untuk mendapatkan Combo Skor!',
      },
    ],
    hiddenItems: [
      { id: 'kain', name: 'Kain Denim', x: 23, y: 78, w: 13, h: 18, desc: 'Potongan kain denim tersangkut di batang kayu. Rentan kontaminasi.' },
      { id: 'jam', name: 'Jam Tangan', x: 33, y: 86, w: 9, h: 11, desc: 'Jam tangan perak di atas batu, berhenti tepat saat benturan terjadi.' },
      { id: 'kartu', name: 'Kartu ID Hangus', x: 45, y: 91, w: 10, h: 11, desc: 'Kartu identitas terbakar di lumpur, nama sudah tidak terbaca.' },
      { id: 'koper', name: 'Koper Merah', x: 67, y: 73, w: 16, h: 19, desc: 'Koper merah terbuka tanpa label nama penumpang.' },
      { id: 'tas', name: 'Tas Penumpang', x: 93, y: 72, w: 11, h: 15, desc: 'Tas biru di sisi kanan TKP, tidak ditemukan dokumen identitas.' },
      { id: 'gigi', name: 'Gigi dan Tulang', x: 42, y: 38, w: 14, h: 18, desc: 'Ditemukan di area kabin yang terbuka. Sangat ideal untuk ekstraksi DNA forensik!' },
    ],
    labStep1Options: [
      {
        id: 'kain',
        img: '/bukti-kain.png',
        name: 'Kain Denim',
        desc: 'Terbakar sebagian & rentan kontaminasi lingkungan.',
        isCorrect: false,
      },
      {
        id: 'gigi',
        img: '/bukti-gigi.png',
        name: 'Gigi dan Tulang',
        desc: 'Enamel gigi dan jaringan tulang keras melindungi DNA dari panas ekstrem.',
        isCorrect: true,
      },
      {
        id: 'koper',
        img: '/bukti-koper.png',
        name: 'Koper Merah',
        desc: 'Benda non-biologis, tidak ada jaringan sel korban.',
        isCorrect: false,
      },
    ],
    labStep1Success: 'Tepat! Gigi dan tulang adalah bagian tubuh paling stabil untuk ekstraksi DNA forensik.',
    labStep1Error: 'Kurang tepat! Pilih jaringan biologis yang paling terlindungi dari panas dan kerusakan.',
    pipettePrompt: 'Klik tabung di bawah untuk meneteskan ekstrak DNA dari gigi dan tulang!',
    initialOrder: ['Amplifikasi PCR', 'Elektroforesis', 'Ekstraksi DNA', 'Kuantifikasi'],
    identifyUnit: 'RS FORENSIK • UNIT DVI (DISASTER VICTIM IDENTIFICATION)',
    identifyTitle: 'Monitor Pencocokan Profil DNA (STR)',
    identifySampleLabel: 'SAMPEL KORBAN (NO. RM: DVI-001) — SCANNING',
    identifySourceTag: 'BAHAN: GIGI DAN TULANG',
    identifyBtnText: 'Konfirmasi Identitas',
    victimWave: '0,40 20,40 30,8 40,40 70,40 85,16 98,40 135,40 150,6 165,40 195,40 208,20 220,40 240,40',
    candidates: [
      {
        id: 'A',
        badge: 'PEMBANDING #A',
        sampleType: 'SWAB BUKAL',
        name: 'Keluarga A (Andi Wijaya)',
        note: 'Melaporkan anggota keluarga hilang di penerbangan sektor selatan.',
        wave: '0,40 15,40 25,18 35,40 55,40 65,8 75,40 110,40 125,14 140,40 180,40 195,10 210,40 240,40',
        isMatch: false,
      },
      {
        id: 'B',
        badge: 'PEMBANDING #B',
        sampleType: 'SWAB BUKAL',
        name: 'Keluarga B (Budi Santoso)',
        note: 'Menyerahkan sampel DNA pembanding dari anak kandung korban.',
        wave: '0,40 20,40 30,10 40,40 70,40 85,18 98,40 135,40 150,8 165,40 195,40 208,22 220,40 240,40',
        isMatch: true,
      },
      {
        id: 'C',
        badge: 'PEMBANDING #C',
        sampleType: 'SWAB BUKAL',
        name: 'Keluarga C (Citra Lestari)',
        note: 'Menyerahkan sampel DNA pembanding dari saudara kandung.',
        wave: '0,40 40,40 55,10 70,40 100,40 115,22 130,40 165,40 180,12 195,40 220,40 230,26 240,40',
        isMatch: false,
      },
    ],
    solvedHeading: 'Korban Teridentifikasi: Budi Santoso (Keluarga B)',
    solvedDesc:
      'Kerja luar biasa, Investigator! Bukti dari TKP, analisis ekstraksi & PCR dari gigi dan tulang, serta pencocokan profil STR membuktikan hubungan biologis korban dengan Keluarga B.',
  },
  2: {
    id: 2,
    code: 'CASE #002',
    title: 'Kasus Pembunuhan',
    subtitle: 'Tragedi Ruang Kerja Tengah Malam',
    thumb: '/tkp-pembunuhan.png',
    tkpImg: '/tkp-pembunuhan.png',
    hasVideoIntro: true,
    videoSrc: '/pembunuhan.mp4',
    videoBadge: 'REKAMAN CCTV • RUANG KERJA TENGAH MALAM',
    shortDesc:
      'Pengusaha Hendra Kusuma ditemukan tewas di ruang kerjanya saat hujan deras. Ungkap pembunuhnya lewat jejak darah di TKP!',
    introDialogues: [
      {
        speaker: 'Inspektur Raka',
        role: 'Detektif Kriminal',
        side: 'left',
        text: 'Rekaman tadi sangat mengejutkan, Investigator! Tengah malam tadi pengusaha Hendra Kusuma ditemukan tewas di ruang kerja pribadinya, dan surat wasiat barunya nyaris habis dibakar.',
      },
      {
        speaker: 'Dr. Maya',
        role: 'Kepala Lab Forensik',
        side: 'right',
        text: 'Menariknya, korban sempat melakukan perlawanan sebelum jatuh. Aku curiga pelaku ikut terluka dan meninggalkan jejak biologis di lantai ruang kerja ini.',
      },
      {
        speaker: 'Inspektur Raka',
        role: 'Detektif Kriminal',
        side: 'left',
        text: 'Kita punya 3 tersangka utama dengan alibi berbeda. Cari semua barang bukti di ruang kerja, proses DNA-nya di lab, dan tangkap pembunuh sebenarnya!',
      },
    ],
    hiddenItems: [
      { id: 'gelas', name: 'Gelas Anggur Pecah', x: 21, y: 84, w: 14, h: 15, desc: 'Pecahan gelas anggur merah di karpet—tanda terjadinya perkelahian mendadak.' },
      { id: 'jam_meja', name: 'Jam Meja Retak', x: 13, y: 41, w: 9, h: 13, desc: 'Jam antik terjatuh dan berhenti di pukul 22.09, petunjuk waktu kejadian.' },
      { id: 'belati', name: 'Belati Antik', x: 60, y: 53, w: 12, h: 10, desc: 'Belati koleksi milik korban di atas meja kerja yang diduga dipakai menyerang.' },
      { id: 'darah', name: 'Bercak Darah Pelaku', x: 52, y: 87, w: 13, h: 12, desc: 'Tetesan darah segar di lantai kayu bukan milik korban—sumber DNA inti pelaku!' },
      { id: 'wasiat', name: 'Surat Wasiat Terbakar', x: 78, y: 88, w: 15, h: 14, desc: 'Dokumen wasiat baru yang dibakar terburu-buru di dekat tempat sampah.' },
      { id: 'sarung', name: 'Sarung Tangan Robek', x: 89, y: 75, w: 10, h: 11, desc: 'Sarung tangan kulit hitam dengan sayatan tajam di bagian telapak.' },
    ],
    labStep1Options: [
      {
        id: 'jam_meja',
        img: '/bukti-jam.png',
        name: 'Jam Meja Retak',
        desc: 'Hanya menunjukkan perkiraan waktu kejadian, tidak mengandung sel DNA.',
        isCorrect: false,
      },
      {
        id: 'darah',
        img: '/bukti-darah.png',
        name: 'Swab Bercak Darah',
        desc: 'Mengandung sel darah putih (leukosit) berinti yang kaya DNA pelaku.',
        isCorrect: true,
      },
      {
        id: 'wasiat',
        img: '/bukti-wasiat.png',
        name: 'Surat Wasiat Terbakar',
        desc: 'Kertas terbakar dan penuh abu, DNA sangat terdegradasi.',
        isCorrect: false,
      },
    ],
    labStep1Success: 'Tepat! Swab bercak darah segar mengandung leukosit dengan DNA inti pelaku yang utuh.',
    labStep1Error: 'Kurang tepat! Pilih sampel biologis segar yang menyimpan DNA inti pelaku.',
    pipettePrompt: 'Klik tabung di bawah untuk meneteskan ekstrak DNA dari swab bercak darah!',
    initialOrder: ['Kuantifikasi', 'Elektroforesis', 'Amplifikasi PCR', 'Ekstraksi DNA'],
    identifyUnit: 'RS FORENSIK • UNIT DNA KRIMINAL',
    identifyTitle: 'Pencocokan DNA TKP dengan 3 Tersangka',
    identifySampleLabel: 'DNA BERCAK DARAH TKP (EVIDENCE #002) — SCANNING',
    identifySourceTag: 'BAHAN: SWAB DARAH LANTAI',
    identifyBtnText: 'Tangkap Pelaku',
    victimWave: '0,40 25,40 38,14 50,40 80,40 92,6 105,40 130,40 144,20 158,40 190,40 205,9 220,40 240,40',
    candidates: [
      {
        id: 'A',
        badge: 'TERSANGKA #1',
        sampleType: 'KEPONAKAN KORBAN',
        name: 'Dimas Pratama',
        note: 'Terlilit utang dan sempat bertengkar soal warisan sore hari sebelum kejadian.',
        wave: '0,40 18,40 30,8 42,40 70,40 82,22 94,40 128,40 140,10 152,40 185,40 200,24 215,40 240,40',
        isMatch: false,
      },
      {
        id: 'B',
        badge: 'TERSANGKA #2',
        sampleType: 'SEKRETARIS PRIBADI',
        name: 'Ratna Dewi',
        note: 'Memegang kunci cadangan ruang kerja, mengaku lembur di ruang arsip lantai 1.',
        wave: '0,40 40,40 52,16 64,40 95,40 110,12 125,40 155,40 168,8 182,40 210,40 222,18 234,40 240,40',
        isMatch: false,
      },
      {
        id: 'C',
        badge: 'TERSANGKA #3',
        sampleType: 'REKAN BISNIS',
        name: 'dr. Arman Wijaya',
        note: 'Mengaku pulang pukul 21.00, namun telapak tangan kanannya terlihat dibalut perban.',
        wave: '0,40 25,40 38,16 50,40 80,40 92,8 105,40 130,40 144,22 158,40 190,40 205,11 220,40 240,40',
        isMatch: true,
      },
    ],
    solvedHeading: 'Pelaku Tertangkap: dr. Arman Wijaya (Tersangka #3)',
    solvedDesc:
      'Kasus pembunuhan terpecahkan! Profil STR dari bercak darah di lantai ruang kerja identik dengan dr. Arman Wijaya. Ia nekat menyerang korban untuk membakar surat wasiat baru yang mencabut sahamnya, namun telapak tangannya tersayat saat korban melawan.',
  },
};

export default function ForensicGame({ onBackToMenu }) {
  const [level1Solved, setLevel1Solved] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_LVL1_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [level2Solved, setLevel2Solved] = useState(() => {
    try {
      return localStorage.getItem(STORAGE_LVL2_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [muted, setMuted] = useState(() => isSoundMuted());
  const [currentLevelId, setCurrentLevelId] = useState(1);
  // 'level_select' | 'video_intro' | 'intro' | 'tablet' | 'scene_tkp' | 'scene_lab' | 'scene_identify' | 'solved' | 'outro'
  const [view, setView] = useState('level_select');
  const [introIdx, setIntroIdx] = useState(0);
  const [typedText, setTypedText] = useState('');
  const [videoError, setVideoError] = useState(false);

  // === OUTRO STATE ===
  const [outroStep, setOutroStep] = useState('dialogue'); // 'dialogue' | 'thanks'
  const [outroIdx, setOutroIdx] = useState(0);

  const [totalScore, setTotalScore] = useState(0);
  const [displayScore, setDisplayScore] = useState(0);
  const [stars, setStars] = useState(0);
  const [tkpDone, setTkpDone] = useState(false);
  const [labDone, setLabDone] = useState(false);

  // === HIDDEN OBJECT STATE ===
  const [foundIds, setFoundIds] = useState([]);
  const [combo, setCombo] = useState(1);
  const [lastClickTime, setLastClickTime] = useState(0);
  const [floatingTexts, setFloatingTexts] = useState([]);
  const [bursts, setBursts] = useState([]);
  const [tkpShake, setTkpShake] = useState(false);
  const [hintId, setHintId] = useState(null);
  const [hintCooldown, setHintCooldown] = useState(false);
  const [lastClueInfo, setLastClueInfo] = useState(null);

  // === LAB FORENSIK STATE ===
  const [labStep, setLabStep] = useState(1);
  const [labFeedback, setLabFeedback] = useState(null);
  const [wrongCardId, setWrongCardId] = useState(null);
  const [pipettePhase, setPipettePhase] = useState('idle');
  const [isRunningPCR, setIsRunningPCR] = useState(false);
  const [pcrProgress, setPcrProgress] = useState(0);

  const correctOrder = ['Ekstraksi DNA', 'Kuantifikasi', 'Amplifikasi PCR', 'Elektroforesis'];
  const [orderedSteps, setOrderedSteps] = useState(LEVELS[1].initialOrder);

  // === IDENTIFIKASI STATE ===
  const [wrongCandidate, setWrongCandidate] = useState(null);

  const activeLevel = LEVELS[currentLevelId];

  const handleToggleMute = () => {
    const next = toggleSoundMute();
    setMuted(next);
    if (!next) playClick();
  };

  const openOutro = () => {
    playClick();
    setOutroStep('dialogue');
    setOutroIdx(0);
    setTypedText('');
    setView('outro');
  };

  const startLevel = (lvlId) => {
    playClick();
    const cfg = LEVELS[lvlId];
    setCurrentLevelId(lvlId);
    setIntroIdx(0);
    setTypedText('');
    setVideoError(false);
    setTotalScore(0);
    setDisplayScore(0);
    setStars(0);
    setTkpDone(false);
    setLabDone(false);
    setFoundIds([]);
    setCombo(1);
    setLastClickTime(0);
    setFloatingTexts([]);
    setBursts([]);
    setTkpShake(false);
    setHintId(null);
    setHintCooldown(false);
    setLastClueInfo(null);
    setLabStep(1);
    setLabFeedback(null);
    setWrongCardId(null);
    setPipettePhase('idle');
    setIsRunningPCR(false);
    setPcrProgress(0);
    setOrderedSteps([...cfg.initialOrder]);
    setWrongCandidate(null);
    setView(cfg.hasVideoIntro ? 'video_intro' : 'intro');
  };

  // Efek Typewriter untuk Dialog Intro & Dialog Epilog Outro
  useEffect(() => {
    const isIntro = view === 'intro';
    const isOutroDialogue = view === 'outro' && outroStep === 'dialogue';
    if (!isIntro && !isOutroDialogue) return;

    const fullText = isIntro
      ? activeLevel.introDialogues[introIdx].text
      : OUTRO_DIALOGUES[outroIdx].text;

    setTypedText('');
    let i = 0;
    const timer = setInterval(() => {
      i++;
      setTypedText(fullText.slice(0, i));
      if (i >= fullText.length) clearInterval(timer);
    }, 18);
    return () => clearInterval(timer);
  }, [introIdx, outroIdx, outroStep, view, currentLevelId]);

  // Efek Rolling Score di HUD
  useEffect(() => {
    if (displayScore === totalScore) return;
    const diff = totalScore - displayScore;
    const step = Math.ceil(Math.abs(diff) / 8) * (diff > 0 ? 1 : -1);
    const t = setTimeout(() => {
      if (Math.abs(diff) <= Math.abs(step)) setDisplayScore(totalScore);
      else setDisplayScore((prev) => prev + step);
    }, 25);
    return () => clearTimeout(t);
  }, [totalScore, displayScore]);

  // Simpan progres saat level selesai + fanfare + confetti
  useEffect(() => {
    if (view === 'solved') {
      playCaseSolved();
      confetti({ particleCount: 160, spread: 90, origin: { y: 0.55 } });
      try {
        if (currentLevelId === 1) {
          localStorage.setItem(STORAGE_LVL1_KEY, 'true');
          setLevel1Solved(true);
        } else if (currentLevelId === 2) {
          localStorage.setItem(STORAGE_LVL2_KEY, 'true');
          setLevel2Solved(true);
        }
      } catch {
        if (currentLevelId === 1) setLevel1Solved(true);
        if (currentLevelId === 2) setLevel2Solved(true);
      }
    }
  }, [view, currentLevelId]);

  // Confetti meriah saat masuk ke kartu Ucapan Terima Kasih Outro
  useEffect(() => {
    if (view === 'outro' && outroStep === 'thanks') {
      playCaseSolved();
      confetti({ particleCount: 110, spread: 80, origin: { x: 0.25, y: 0.6 } });
      const t = setTimeout(() => {
        confetti({ particleCount: 110, spread: 80, origin: { x: 0.75, y: 0.6 } });
      }, 280);
      return () => clearTimeout(t);
    }
  }, [view, outroStep]);

  const spawnFloat = (x, y, text, isError = false) => {
    const id = Date.now() + Math.random();
    setFloatingTexts((prev) => [...prev, { id, x, y, text, isError }]);
    setTimeout(() => setFloatingTexts((prev) => prev.filter((item) => item.id !== id)), 950);
  };

  const spawnBurst = (x, y) => {
    const id = Date.now() + Math.random();
    setBursts((prev) => [...prev, { id, x, y }]);
    setTimeout(() => setBursts((prev) => prev.filter((b) => b.id !== id)), 700);
  };

  const handleItemClick = (e, item) => {
    e.stopPropagation();
    if (foundIds.includes(item.id)) return;

    const now = Date.now();
    const newCombo = now - lastClickTime < 5000 ? Math.min(6, combo + 1) : 1;
    const pts = 10000 * newCombo;

    playClueFound(newCombo);
    setCombo(newCombo);
    setLastClickTime(now);
    setTotalScore((prev) => prev + pts);
    setFoundIds((prev) => {
      const next = [...prev, item.id];
      if (next.length === activeLevel.hiddenItems.length) {
        setTkpDone(true);
        setStars((s) => Math.max(s, 1));
        setTimeout(() => playSuccess(), 280);
      }
      return next;
    });
    setHintId(null);
    setLastClueInfo(item);
    spawnBurst(item.x, item.y);
    spawnFloat(item.x, item.y, `+${pts.toLocaleString()} (x${newCombo})`);
  };

  const handleMisclick = (e) => {
    if (tkpDone) return;
    playError();
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setCombo(1);
    setTotalScore((prev) => Math.max(0, prev - 2500));
    setTkpShake(true);
    setTimeout(() => setTkpShake(false), 380);
    spawnFloat(x, y, '-2.500', true);
  };

  const triggerHint = () => {
    if (hintCooldown) return;
    const remaining = activeLevel.hiddenItems.filter((i) => !foundIds.includes(i.id));
    if (remaining.length === 0) return;
    playRadar();
    setHintId(remaining[0].id);
    setHintCooldown(true);
    setTimeout(() => setHintCooldown(false), 5000);
  };

  const notifyLab = (type, msg) => {
    setLabFeedback({ type, msg });
    setTimeout(() => setLabFeedback(null), 2600);
  };

  const triggerWrongCard = (id) => {
    setWrongCardId(id);
    setTimeout(() => setWrongCardId(null), 450);
  };

  const handleStartPipette = () => {
    if (pipettePhase !== 'idle') return;
    playClick();
    setPipettePhase('moving');
    setTimeout(() => {
      setPipettePhase('dropping');
      playDroplet();
    }, 650);
    setTimeout(() => {
      setPipettePhase('done');
      playSuccess();
      setTotalScore((p) => p + 15000);
      notifyLab('success', 'Ekstraksi berhasil! Tetesan DNA murni telah masuk ke tabung lisis.');
    }, 1500);
  };

  const startPCRAnimation = () => {
    playPcrBeep(740);
    setIsRunningPCR(true);
    setPcrProgress(0);
    let p = 0;
    const interval = setInterval(() => {
      p += 5;
      setPcrProgress(p);
      if (p === 35) playPcrBeep(880);
      if (p === 70) playPcrBeep(1040);
      if (p >= 100) {
        clearInterval(interval);
        playSuccess();
        setTimeout(() => {
          setIsRunningPCR(false);
          setTotalScore((s) => s + 20000);
          setLabDone(true);
          setStars((s) => Math.max(s, 2));
          setView('scene_identify');
        }, 450);
      }
    }, 75);
  };

  const DnaGraph = ({ points, color, scan = false }) => (
    <div className="relative overflow-hidden rounded border border-slate-700 bg-[#060b14]">
      <svg viewBox="0 0 240 48" className="w-full h-12">
        <line x1="0" y1="40" x2="240" y2="40" stroke="#1e293b" strokeWidth="1" />
        <motion.polyline
          fill="none"
          stroke={color}
          strokeWidth="2.5"
          strokeLinejoin="round"
          points={points}
          initial={{ pathLength: 0, opacity: 0.3 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.2, ease: 'easeInOut' }}
        />
      </svg>
      {scan && (
        <motion.div
          animate={{ x: ['-10%', '110%'] }}
          transition={{ duration: 2.2, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-y-0 w-10 bg-gradient-to-r from-transparent via-cyan-400/35 to-transparent pointer-events-none"
        />
      )}
    </div>
  );

  const stepMeta = {
    'Ekstraksi DNA': {
      img: '/rak-tabung.png',
      desc: 'Memecah sel dan memurnikan untaian DNA dari sampel.',
    },
    'Kuantifikasi': {
      img: '/alat-kuantifikasi.png',
      desc: 'Mengukur konsentrasi dan kemurnian DNA hasil ekstraksi.',
    },
    'Amplifikasi PCR': {
      img: '/mesin-pcr.png',
      desc: 'Menggandakan jutaan salinan lokus STR target.',
    },
    'Elektroforesis': {
      img: '/alat-elektroforesis.png',
      desc: 'Memisahkan fragmen DNA untuk membaca grafik profil STR.',
    },
  };

  const handleBackNav = () => {
    playClick();
    if (view === 'level_select') onBackToMenu();
    else if (
      view === 'video_intro' ||
      view === 'intro' ||
      view === 'tablet' ||
      view === 'solved' ||
      view === 'outro'
    ) {
      setView('level_select');
    } else {
      setView('tablet');
    }
  };

  const backButtonLabel =
    view === 'level_select'
      ? '← Menu Utama'
      : view === 'video_intro' ||
        view === 'intro' ||
        view === 'tablet' ||
        view === 'solved' ||
        view === 'outro'
      ? '← Pilih Level'
      : '← Tablet Kasus';

  return (
    <div className="w-full max-w-5xl mx-auto bg-[#09111f] text-slate-100 rounded-2xl border-2 border-slate-700 shadow-[0_0_45px_rgba(0,0,0,0.7)] overflow-hidden select-none">
      {/* === TOP HUD BAR === */}
      <div className="bg-gradient-to-r from-[#0f172a] via-[#172554] to-[#0f172a] border-b-2 border-amber-500/40 px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <motion.button
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleBackNav}
            className="px-3 py-1.5 rounded bg-slate-900/90 hover:bg-slate-800 border border-slate-600 text-xs font-bold text-slate-200"
          >
            {backButtonLabel}
          </motion.button>
          <div>
            <p className="text-xs sm:text-sm font-black tracking-wider text-amber-400 uppercase">
              {view === 'level_select'
                ? 'MYSTERY LAB • FORENSIC INVESTIGATION'
                : view === 'outro'
                ? 'EPILOG • MISI INVESTIGASI SELESAI'
                : `${activeLevel.code} • ${activeLevel.subtitle}`}
            </p>
            {view === 'level_select' ? (
              <p className="text-[11px] text-slate-400">
                Pilih kasus yang tersedia untuk memulai penyelidikan
              </p>
            ) : view === 'outro' ? (
              <p className="text-[11px] text-emerald-300 font-semibold">
                Semua Kasus Forensik Berhasil Terpecahkan
              </p>
            ) : (
              <div className="flex items-center gap-1 text-xs">
                {[1, 2, 3].map((s) => (
                  <motion.span
                    key={s}
                    animate={stars >= s ? { scale: [1, 1.4, 1] } : {}}
                    transition={{ duration: 0.4 }}
                    className={stars >= s ? 'text-amber-400' : 'text-slate-600'}
                  >
                    ★
                  </motion.span>
                ))}
                <span className="text-[11px] text-slate-400 ml-1">Level {currentLevelId}</span>
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Tombol Toggle SFX */}
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleToggleMute}
            className={`px-2.5 py-1.5 rounded border text-[11px] font-mono font-bold transition-colors ${
              muted
                ? 'bg-slate-900 border-slate-700 text-slate-500'
                : 'bg-cyan-950/70 border-cyan-500/40 text-cyan-300'
            }`}
          >
            {muted ? 'SFX OFF' : 'SFX ON'}
          </motion.button>

          {view !== 'level_select' && view !== 'outro' && (
            <>
              {view === 'scene_tkp' && (
                <motion.div
                  key={combo}
                  initial={{ scale: 1.35 }}
                  animate={{ scale: 1 }}
                  className="bg-blue-950 border border-blue-400/60 px-2.5 py-1 rounded text-xs font-black text-blue-300 shadow-[0_0_12px_rgba(59,130,246,0.4)]"
                >
                  COMBO x{combo}
                </motion.div>
              )}
              <div className="bg-slate-950 border border-amber-500/50 px-3 py-1 rounded flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase text-amber-400">Score</span>
                <span className="text-sm font-black text-white tabular-nums">
                  {displayScore.toLocaleString()}
                </span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* === MAIN STAGE === */}
      <div className="relative min-h-[480px]">
        <AnimatePresence mode="wait">
          {/* 0. LAYAR PILIHAN LEVEL */}
          {view === 'level_select' && (
            <motion.div
              key="level_select"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="p-5 sm:p-8"
            >
              <div className="flex flex-wrap items-end justify-between gap-3 border-b border-slate-800 pb-4 mb-6">
                <div>
                  <span className="text-[11px] font-black uppercase tracking-widest text-amber-400">
                    Case File Selection
                  </span>
                  <h2 className="text-2xl sm:text-3xl font-black text-white mt-0.5">
                    Pilih Level Investigasi
                  </h2>
                </div>
                <div className="flex items-center gap-2.5 flex-wrap">
                  <span className="text-xs font-mono text-slate-400 bg-slate-900 border border-slate-700 px-3 py-1.5 rounded-lg">
                    Kasus Selesai: {(level1Solved ? 1 : 0) + (level2Solved ? 1 : 0)} / 2
                  </span>
                  {level1Solved && level2Solved && (
                    <motion.button
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={openOutro}
                      className="text-xs font-black uppercase tracking-wider px-3.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-400/60 text-emerald-300"
                    >
                      Putar Outro &amp; Apresiasi ▶
                    </motion.button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* KARTU LEVEL 1 */}
                <motion.button
                  whileHover={{ y: -5, scale: 1.01 }}
                  whileTap={{ scale: 0.985 }}
                  onClick={() => startLevel(1)}
                  className={`group rounded-2xl border-2 text-left overflow-hidden flex flex-col justify-between transition-all shadow-xl ${
                    level1Solved
                      ? 'bg-emerald-950/20 border-emerald-500/60 hover:border-emerald-400'
                      : 'bg-slate-900/95 border-amber-400/80 hover:border-amber-300 shadow-[0_0_30px_rgba(251,191,36,0.18)]'
                  }`}
                >
                  <div>
                    <div className="relative h-44 w-full overflow-hidden bg-slate-950">
                      <img
                        src={LEVELS[1].thumb}
                        alt="Level 1 Kecelakaan Pesawat"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/35 to-transparent" />
                      <span className="absolute top-3 left-3 bg-amber-500 text-slate-950 text-[11px] font-black px-3 py-1 rounded-full tracking-wider">
                        LEVEL 1 • CASE #001
                      </span>
                      <span
                        className={`absolute top-3 right-3 text-[11px] font-black px-2.5 py-1 rounded-full border ${
                          level1Solved
                            ? 'bg-emerald-950/90 border-emerald-400 text-emerald-300'
                            : 'bg-blue-950/90 border-blue-400 text-blue-300'
                        }`}
                      >
                        {level1Solved ? '✓ SELESAI' : 'TERBUKA'}
                      </span>
                    </div>
                    <div className="p-5">
                      <h3 className="text-xl font-black text-white mb-1">{LEVELS[1].title}</h3>
                      <p className="text-xs font-bold text-amber-300/90 mb-2">{LEVELS[1].subtitle}</p>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        {LEVELS[1].shortDesc}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 pb-5">
                    <span className="inline-block px-4 py-2 rounded-xl bg-amber-500 group-hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider">
                      {level1Solved ? 'Main Ulang Level 1 →' : 'Mulai Level 1 →'}
                    </span>
                  </div>
                </motion.button>

                {/* KARTU LEVEL 2 */}
                <motion.button
                  whileHover={level1Solved ? { y: -5, scale: 1.01 } : {}}
                  whileTap={level1Solved ? { scale: 0.985 } : {}}
                  disabled={!level1Solved}
                  onClick={() => level1Solved && startLevel(2)}
                  className={`group rounded-2xl border-2 text-left overflow-hidden flex flex-col justify-between transition-all shadow-xl ${
                    !level1Solved
                      ? 'bg-slate-900/50 border-slate-800 cursor-not-allowed'
                      : level2Solved
                      ? 'bg-emerald-950/20 border-emerald-500/60 hover:border-emerald-400'
                      : 'bg-slate-900/95 border-rose-500/80 hover:border-rose-400 shadow-[0_0_30px_rgba(244,63,94,0.2)]'
                  }`}
                >
                  <div>
                    <div className="relative h-44 w-full overflow-hidden bg-slate-950">
                      <img
                        src={LEVELS[2].thumb}
                        alt="Level 2 Kasus Pembunuhan"
                        className={`w-full h-full object-cover transition-transform duration-500 ${
                          level1Solved
                            ? 'group-hover:scale-105'
                            : 'grayscale brightness-50 blur-[1px]'
                        }`}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/45 to-transparent" />
                      <span className="absolute top-3 left-3 bg-rose-600 text-white text-[11px] font-black px-3 py-1 rounded-full tracking-wider">
                        LEVEL 2 • CASE #002
                      </span>
                      <span
                        className={`absolute top-3 right-3 text-[11px] font-black px-2.5 py-1 rounded-full border ${
                          !level1Solved
                            ? 'bg-slate-950/90 border-slate-600 text-slate-400'
                            : level2Solved
                            ? 'bg-emerald-950/90 border-emerald-400 text-emerald-300'
                            : 'bg-rose-950/90 border-rose-400 text-rose-300'
                        }`}
                      >
                        {!level1Solved ? 'TERKUNCI' : level2Solved ? '✓ SELESAI' : 'TERBUKA'}
                      </span>

                      {!level1Solved && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="bg-slate-950/85 border border-slate-600 px-4 py-2 rounded-xl text-center">
                            <p className="text-xs font-black text-slate-200 uppercase tracking-wider">
                              Terkunci
                            </p>
                            <p className="text-[11px] text-slate-400">
                              Selesaikan Level 1 untuk membuka
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                    <div className={`p-5 ${!level1Solved ? 'opacity-60' : ''}`}>
                      <h3 className="text-xl font-black text-white mb-1">{LEVELS[2].title}</h3>
                      <p className="text-xs font-bold text-rose-300/90 mb-2">{LEVELS[2].subtitle}</p>
                      <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                        {LEVELS[2].shortDesc}
                      </p>
                    </div>
                  </div>
                  <div className="px-5 pb-5">
                    <span
                      className={`inline-block px-4 py-2 rounded-xl font-black text-xs uppercase tracking-wider ${
                        !level1Solved
                          ? 'bg-slate-800 text-slate-500 border border-slate-700'
                          : 'bg-rose-600 group-hover:bg-rose-500 text-white'
                      }`}
                    >
                      {!level1Solved
                        ? 'Selesaikan Level 1 Dulu'
                        : level2Solved
                        ? 'Main Ulang Level 2 →'
                        : 'Mulai Level 2 →'}
                    </span>
                  </div>
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* 0B. SCENE VIDEO INTRO */}
          {view === 'video_intro' && (
            <motion.div
              key={`video_intro_${currentLevelId}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="p-4 sm:p-6 bg-slate-950 flex flex-col justify-between min-h-[480px]"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-pulse" />
                  <span className="text-xs font-mono font-bold uppercase tracking-widest text-red-400">
                    {activeLevel.videoBadge}
                  </span>
                </div>
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    playClick();
                    setView('intro');
                  }}
                  className="px-4 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow"
                >
                  Lanjut ke Briefing ▶
                </motion.button>
              </div>

              <div className="relative w-full aspect-video rounded-xl overflow-hidden border-2 border-slate-700 bg-black flex items-center justify-center shadow-2xl">
                {!videoError ? (
                  <video
                    key={activeLevel.videoSrc}
                    src={activeLevel.videoSrc}
                    autoPlay
                    playsInline
                    controls
                    onEnded={() => setView('intro')}
                    onError={() => setVideoError(true)}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="text-center p-6 max-w-md">
                    <p className="text-amber-400 font-black text-base mb-2">
                      File Video Belum Ditemukan
                    </p>
                    <p className="text-xs text-slate-300 leading-relaxed mb-4">
                      Simpan video Level {currentLevelId} kamu di folder{' '}
                      <code className="bg-slate-800 px-1.5 py-0.5 rounded text-cyan-300">
                        public{activeLevel.videoSrc}
                      </code>{' '}
                      lalu refresh browser.
                    </p>
                    <button
                      onClick={() => {
                        playClick();
                        setView('intro');
                      }}
                      className="px-5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold"
                    >
                      Lanjut ke Percakapan →
                    </button>
                  </div>
                )}
              </div>

              <p className="text-[11px] text-slate-400 text-center mt-3">
                Video akan otomatis lanjut ke percakapan Inspektur Raka &amp; Dr. Maya setelah selesai.
              </p>
            </motion.div>
          )}

          {/* 1. INTRO VISUAL NOVEL */}
          {view === 'intro' && (
            <motion.div
              key="intro"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="relative min-h-[480px] flex flex-col justify-between p-5 sm:p-7 bg-cover bg-center"
              style={{
                backgroundImage: `linear-gradient(to bottom, rgba(9,17,31,0.55), rgba(9,17,31,0.92)), url('${activeLevel.tkpImg}')`,
              }}
            >
              <div className="flex justify-between items-center z-10">
                <span className="bg-red-600/85 border border-red-400 text-white text-xs font-black px-3 py-1 rounded uppercase tracking-widest shadow">
                  Briefing {activeLevel.code}
                </span>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => {
                    playClick();
                    setView('tablet');
                  }}
                  className="text-xs font-bold text-slate-200 hover:text-white px-3 py-1.5 rounded bg-slate-900/80 border border-slate-600"
                >
                  SKIP ⏭
                </motion.button>
              </div>

              <div className="flex justify-around items-end my-4 z-10">
                <motion.div
                  animate={
                    activeLevel.introDialogues[introIdx].side === 'left'
                      ? { y: [0, -6, 0], scale: 1.06, opacity: 1 }
                      : { y: 0, scale: 0.92, opacity: 0.45 }
                  }
                  transition={{ duration: 0.45 }}
                  className="flex flex-col items-center"
                >
                  <img
                    src="/Raka.png"
                    alt="Inspektur Raka"
                    className={`w-28 h-28 sm:w-36 sm:h-36 rounded-2xl object-cover border-4 shadow-2xl ${
                      activeLevel.introDialogues[introIdx].side === 'left'
                        ? 'border-blue-400 shadow-[0_0_25px_rgba(59,130,246,0.5)]'
                        : 'border-slate-700 grayscale-[45%]'
                    }`}
                  />
                  <span className="mt-2 text-xs font-black bg-slate-950/85 px-2.5 py-0.5 rounded text-blue-300">
                    Inspektur Raka
                  </span>
                </motion.div>

                <motion.div
                  animate={
                    activeLevel.introDialogues[introIdx].side === 'right'
                      ? { y: [0, -6, 0], scale: 1.06, opacity: 1 }
                      : { y: 0, scale: 0.92, opacity: 0.45 }
                  }
                  transition={{ duration: 0.45 }}
                  className="flex flex-col items-center"
                >
                  <img
                    src="/maya.png"
                    alt="Dr. Maya"
                    className={`w-28 h-28 sm:w-36 sm:h-36 rounded-2xl object-cover border-4 shadow-2xl ${
                      activeLevel.introDialogues[introIdx].side === 'right'
                        ? 'border-emerald-400 shadow-[0_0_25px_rgba(16,185,129,0.5)]'
                        : 'border-slate-700 grayscale-[45%]'
                    }`}
                  />
                  <span className="mt-2 text-xs font-black bg-slate-950/85 px-2.5 py-0.5 rounded text-emerald-300">
                    Dr. Maya (ATLM)
                  </span>
                </motion.div>
              </div>

              <motion.div
                key={`${currentLevelId}-${introIdx}`}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-slate-950/95 border-2 border-blue-500/70 rounded-xl p-5 shadow-2xl z-10"
              >
                <div className="flex items-center gap-2 mb-2">
                  <span className="bg-blue-600 text-white text-xs font-black px-2.5 py-0.5 rounded uppercase">
                    {activeLevel.introDialogues[introIdx].speaker}
                  </span>
                  <span className="text-xs text-slate-400">
                    {activeLevel.introDialogues[introIdx].role}
                  </span>
                </div>
                <p className="text-sm sm:text-base text-slate-100 leading-relaxed mb-4 min-h-[48px]">
                  "{typedText}"
                </p>
                <div className="flex justify-end">
                  <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      playClick();
                      if (introIdx < activeLevel.introDialogues.length - 1) setIntroIdx(introIdx + 1);
                      else setView('tablet');
                    }}
                    className="px-6 py-2.5 rounded-lg bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs sm:text-sm uppercase tracking-wider shadow-lg"
                  >
                    {introIdx < activeLevel.introDialogues.length - 1 ? 'Lanjut ▶' : 'Buka Tablet Kasus ▶'}
                  </motion.button>
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* 2. POLICE TABLET HUB */}
          {view === 'tablet' && (
            <motion.div
              key="tablet"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="p-5 sm:p-7"
            >
              <div className="mb-6 flex flex-wrap justify-between items-end gap-3 border-b border-slate-800 pb-4">
                <div>
                  <span className="text-[11px] font-black uppercase tracking-widest text-blue-400">
                    Police Case Tablet • Level {currentLevelId}
                  </span>
                  <h2 className="text-xl sm:text-2xl font-black text-white">
                    Papan Investigasi {activeLevel.code}
                  </h2>
                </div>
                <p className="text-xs text-slate-400">
                  Selesaikan TKP → Lab Forensik → {currentLevelId === 1 ? 'Identifikasi Korban' : 'Tangkap Pelaku'}
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <motion.button
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.05 }}
                  whileHover={{ y: -5, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    playClick();
                    setView('scene_tkp');
                  }}
                  className={`rounded-xl border-2 text-left overflow-hidden transition-colors flex flex-col justify-between ${
                    tkpDone
                      ? 'bg-emerald-950/30 border-emerald-500/60'
                      : 'bg-slate-900 border-amber-400 shadow-[0_0_25px_rgba(251,191,36,0.2)]'
                  }`}
                >
                  <div className="h-32 w-full relative overflow-hidden">
                    <img src={activeLevel.tkpImg} alt="TKP" className="w-full h-full object-cover" />
                    <span className="absolute top-2 left-2 text-[11px] font-black px-2 py-0.5 rounded bg-amber-500 text-slate-950">
                      1. CRIME SCENE
                    </span>
                    <span className="absolute bottom-2 right-2 text-[11px] font-bold bg-slate-950/85 px-2 py-0.5 rounded text-white">
                      {foundIds.length}/{activeLevel.hiddenItems.length} Bukti
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="text-base font-black text-white mb-1">
                      {currentLevelId === 1 ? 'Crash Site (Hidden Object)' : 'Ruang Kerja (Hidden Object)'}
                    </h3>
                    <p className="text-xs text-slate-400">Cari 6 barang bukti langsung di gambar TKP.</p>
                  </div>
                </motion.button>

                <motion.button
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.12 }}
                  whileHover={tkpDone ? { y: -5, scale: 1.02 } : {}}
                  whileTap={tkpDone ? { scale: 0.98 } : {}}
                  disabled={!tkpDone}
                  onClick={() => {
                    playClick();
                    setView('scene_lab');
                  }}
                  className={`rounded-xl border-2 text-left overflow-hidden transition-colors flex flex-col justify-between ${
                    labDone
                      ? 'bg-emerald-950/30 border-emerald-500/60'
                      : tkpDone
                      ? 'bg-slate-900 border-blue-400 shadow-[0_0_25px_rgba(59,130,246,0.25)]'
                      : 'bg-slate-900/40 border-slate-800 opacity-50 cursor-not-allowed'
                  }`}
                >
                  <div className="h-32 w-full relative overflow-hidden">
                    <img src="/forensik.png" alt="Forensic Lab" className="w-full h-full object-cover" />
                    <span className="absolute top-2 left-2 text-[11px] font-black px-2 py-0.5 rounded bg-blue-600 text-white">
                      2. FORENSIC LAB
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="text-base font-black text-white mb-1">Laboratorium DNA</h3>
                    <p className="text-xs text-slate-400">
                      {tkpDone ? 'POV ATLM: Ekstraksi, susun PCR & analisis.' : 'Selesaikan TKP terlebih dahulu.'}
                    </p>
                  </div>
                </motion.button>

                <motion.button
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.19 }}
                  whileHover={labDone ? { y: -5, scale: 1.02 } : {}}
                  whileTap={labDone ? { scale: 0.98 } : {}}
                  disabled={!labDone}
                  onClick={() => {
                    playClick();
                    setView('scene_identify');
                  }}
                  className={`rounded-xl border-2 text-left overflow-hidden transition-colors flex flex-col justify-between ${
                    labDone
                      ? 'bg-slate-900 border-cyan-400 shadow-[0_0_25px_rgba(34,211,238,0.25)]'
                      : 'bg-slate-900/40 border-slate-800 opacity-50 cursor-not-allowed'
                  }`}
                >
                  <div className="h-32 w-full relative overflow-hidden">
                    <img src="/rs-forensik.png" alt="RS Forensik" className="w-full h-full object-cover" />
                    <span className="absolute top-2 left-2 text-[11px] font-black px-2 py-0.5 rounded bg-cyan-600 text-white">
                      {currentLevelId === 1 ? '3. RS FORENSIK (DVI)' : '3. ANALISIS TERSANGKA'}
                    </span>
                  </div>
                  <div className="p-4">
                    <h3 className="text-base font-black text-white mb-1">
                      {currentLevelId === 1 ? 'Cocokkan Keluarga' : 'Bandingkan 3 Tersangka'}
                    </h3>
                    <p className="text-xs text-slate-400">
                      {labDone
                        ? currentLevelId === 1
                          ? 'Tentukan keluarga biologis korban!'
                          : 'Cocokkan DNA darah TKP untuk menangkap pelaku!'
                        : 'Selesaikan Lab terlebih dahulu.'}
                    </p>
                  </div>
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* 3. HIDDEN OBJECT SCENE */}
          {view === 'scene_tkp' && (
            <motion.div key="tkp" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
              <motion.div
                onClick={handleMisclick}
                animate={tkpShake ? { x: [-8, 8, -6, 6, 0] } : { x: 0 }}
                transition={{ duration: 0.35 }}
                className="relative w-full aspect-video overflow-hidden cursor-crosshair bg-slate-950"
              >
                <img
                  src={activeLevel.tkpImg}
                  alt={`TKP ${activeLevel.title}`}
                  className="w-full h-full object-cover pointer-events-none"
                />

                <AnimatePresence>
                  {tkpShake && (
                    <motion.div
                      initial={{ opacity: 0.45 }}
                      animate={{ opacity: 0 }}
                      exit={{ opacity: 0 }}
                      transition={{ duration: 0.35 }}
                      className="absolute inset-0 bg-red-600/35 pointer-events-none z-20"
                    />
                  )}
                </AnimatePresence>

                {activeLevel.hiddenItems.map((item) => {
                  const isFound = foundIds.includes(item.id);
                  const isHinted = hintId === item.id;
                  if (isFound) return null;
                  return (
                    <button
                      key={item.id}
                      onClick={(e) => handleItemClick(e, item)}
                      aria-label={item.name}
                      style={{
                        left: `${item.x}%`,
                        top: `${item.y}%`,
                        width: `${item.w}%`,
                        height: `${item.h}%`,
                      }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full bg-transparent hover:bg-white/10 transition-colors"
                    >
                      {isHinted && (
                        <motion.span
                          initial={{ scale: 0.6, opacity: 1 }}
                          animate={{ scale: [0.8, 1.5, 0.8], opacity: [0.9, 0.2, 0.9] }}
                          transition={{ duration: 1.1, repeat: Infinity }}
                          className="absolute inset-0 rounded-full border-4 border-amber-300 bg-amber-400/25 shadow-[0_0_25px_rgba(251,191,36,0.9)]"
                        />
                      )}
                    </button>
                  );
                })}

                {bursts.map((b) => (
                  <motion.div
                    key={b.id}
                    initial={{ scale: 0.2, opacity: 1 }}
                    animate={{ scale: 2.2, opacity: 0 }}
                    transition={{ duration: 0.65, ease: 'easeOut' }}
                    style={{ left: `${b.x}%`, top: `${b.y}%` }}
                    className="absolute -translate-x-1/2 -translate-y-1/2 w-16 h-16 rounded-full border-4 border-amber-300 shadow-[0_0_25px_rgba(251,191,36,0.9)] pointer-events-none z-20"
                  />
                ))}

                {floatingTexts.map((ft) => (
                  <motion.div
                    key={ft.id}
                    initial={{ opacity: 1, y: 0, scale: 0.85 }}
                    animate={{ opacity: 0, y: -42, scale: 1.2 }}
                    transition={{ duration: 0.85 }}
                    style={{ left: `${ft.x}%`, top: `${ft.y}%` }}
                    className={`absolute -translate-x-1/2 pointer-events-none font-black text-sm sm:text-base drop-shadow-[0_2px_4px_rgba(0,0,0,0.95)] z-30 ${
                      ft.isError ? 'text-red-400' : 'text-amber-300'
                    }`}
                  >
                    {ft.text}
                  </motion.div>
                ))}

                <AnimatePresence mode="wait">
                  {lastClueInfo && (
                    <motion.div
                      key={lastClueInfo.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0 }}
                      className="absolute top-3 left-3 max-w-xs bg-slate-950/90 border border-emerald-500/60 rounded-lg px-3 py-2 text-xs pointer-events-none shadow-lg"
                    >
                      <p className="font-bold text-emerald-400">✓ {lastClueInfo.name}</p>
                      <p className="text-slate-300 text-[11px]">{lastClueInfo.desc}</p>
                    </motion.div>
                  )}
                </AnimatePresence>

                {tkpDone && (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute inset-0 bg-slate-950/80 backdrop-blur-xs flex flex-col items-center justify-center p-4 text-center z-30"
                  >
                    <motion.span
                      initial={{ scale: 0.6, y: 15 }}
                      animate={{ scale: 1, y: 0 }}
                      transition={{ type: 'spring', bounce: 0.45 }}
                      className="text-amber-400 font-black text-2xl sm:text-3xl mb-2"
                    >
                      SEMUA BUKTI DITEMUKAN!
                    </motion.span>
                    <p className="text-xs sm:text-sm text-slate-300 mb-5">
                      6 barang bukti berhasil diamankan dan siap dikirim ke Laboratorium Forensik.
                    </p>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        playClick();
                        setView('scene_lab');
                      }}
                      className="px-7 py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-black text-sm shadow-lg"
                    >
                      Kirim ke Lab Forensik →
                    </motion.button>
                  </motion.div>
                )}
              </motion.div>

              <div className="bg-[#0b132b] border-t-2 border-slate-700 p-3 sm:p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-x-5 gap-y-1.5 w-full">
                  {activeLevel.hiddenItems.map((item) => {
                    const found = foundIds.includes(item.id);
                    return (
                      <motion.div
                        key={item.id}
                        animate={found ? { scale: [1, 1.1, 1] } : {}}
                        className={`text-xs sm:text-sm font-bold flex items-center gap-1.5 ${
                          found ? 'line-through text-slate-500' : 'text-amber-200'
                        }`}
                      >
                        <span>{found ? '✓' : '•'}</span>
                        <span>{item.name}</span>
                      </motion.div>
                    );
                  })}
                </div>

                <motion.button
                  whileHover={!hintCooldown && !tkpDone ? { scale: 1.05 } : {}}
                  whileTap={!hintCooldown && !tkpDone ? { scale: 0.95 } : {}}
                  onClick={triggerHint}
                  disabled={hintCooldown || tkpDone}
                  className={`shrink-0 px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider border-2 transition-all ${
                    hintCooldown || tkpDone
                      ? 'bg-slate-800 border-slate-700 text-slate-500 cursor-not-allowed'
                      : 'bg-amber-500 hover:bg-amber-400 border-amber-200 text-slate-950 shadow-[0_0_15px_rgba(245,158,11,0.4)]'
                  }`}
                >
                  {hintCooldown ? 'Radar...' : 'Hint Radar'}
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* 4. LAB FORENSIK FULL GAMBAR + POV ATLM */}
          {view === 'scene_lab' && (
            <motion.div
              key="lab"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="relative p-5 sm:p-7 min-h-[500px] bg-cover bg-center"
              style={{
                backgroundImage: `linear-gradient(to bottom, rgba(9,17,31,0.72), rgba(9,17,31,0.92)), url('/forensik.png')`,
              }}
            >
              <div className="flex flex-wrap justify-between items-center gap-2 mb-5 border-b border-slate-700/80 pb-3">
                <div className="flex items-center gap-3">
                  <motion.img
                    animate={{ y: [0, -3, 0] }}
                    transition={{ duration: 3, repeat: Infinity }}
                    src="/maya.png"
                    alt="Dr. Maya"
                    className="w-12 h-12 rounded-full object-cover border-2 border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.4)]"
                  />
                  <div>
                    <span className="text-[11px] font-black uppercase text-emerald-400">
                      Forensic Lab ({activeLevel.code}) • Tahap {labStep}/4
                    </span>
                    <h2 className="text-lg sm:text-xl font-black text-white">
                      {labStep === 1 && 'Pilih Barang Bukti Terbaik untuk Tes DNA'}
                      {labStep === 2 && 'POV ATLM: Teteskan DNA ke Tabung Ekstraksi'}
                      {labStep === 3 && 'Geser & Urutkan Prosedur Pemeriksaan DNA'}
                      {labStep === 4 && 'Pilih Alat / Metode Amplifikasi DNA'}
                    </h2>
                  </div>
                </div>
              </div>

              <AnimatePresence>
                {labFeedback && (
                  <motion.div
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className={`mb-4 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-bold border ${
                      labFeedback.type === 'success'
                        ? 'bg-emerald-950/90 border-emerald-500 text-emerald-300'
                        : 'bg-red-950/90 border-red-500 text-red-300'
                    }`}
                  >
                    {labFeedback.msg}
                  </motion.div>
                )}
              </AnimatePresence>

              {/* TAHAP 1: PILIH BARANG BUKTI */}
              {labStep === 1 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  {activeLevel.labStep1Options.map((s, idx) => (
                    <motion.button
                      key={s.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={
                        wrongCardId === s.id
                          ? { x: [-8, 8, -8, 8, 0], opacity: 1, y: 0 }
                          : { opacity: 1, y: 0 }
                      }
                      transition={{ delay: idx * 0.08 }}
                      whileHover={{ y: -6, scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => {
                        if (s.isCorrect) {
                          playSuccess();
                          setTotalScore((p) => p + 15000);
                          notifyLab('success', activeLevel.labStep1Success);
                          setTimeout(() => setLabStep(2), 950);
                        } else {
                          playError();
                          triggerWrongCard(s.id);
                          setTotalScore((p) => Math.max(0, p - 2000));
                          notifyLab('error', activeLevel.labStep1Error);
                        }
                      }}
                      className={`p-5 rounded-2xl bg-slate-900/90 backdrop-blur-xs border-2 text-center flex flex-col items-center transition-colors shadow-xl ${
                        wrongCardId === s.id
                          ? 'border-red-500 bg-red-950/70'
                          : 'border-slate-600/80 hover:border-amber-400 hover:bg-slate-800/90'
                      }`}
                    >
                      <div className="w-32 h-32 mb-3 flex items-center justify-center rounded-xl bg-slate-950/60 p-2 border border-slate-700/70">
                        <img
                          src={s.img}
                          alt={s.name}
                          className="w-28 h-28 object-contain drop-shadow-[0_8px_12px_rgba(0,0,0,0.6)]"
                        />
                      </div>
                      <p className="font-black text-white text-base mb-1">{s.name}</p>
                      <p className="text-xs text-slate-300 leading-relaxed">{s.desc}</p>
                    </motion.button>
                  ))}
                </div>
              )}

              {/* TAHAP 2: POV ATLM */}
              {labStep === 2 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-slate-950/85 backdrop-blur-xs border-2 border-cyan-500/40 rounded-2xl p-5 sm:p-6 overflow-hidden relative"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-black uppercase tracking-wider text-cyan-300 bg-cyan-950/80 border border-cyan-500/40 px-2.5 py-1 rounded">
                      POV: AHLI TEKNOLOGI LABORATORIUM MEDIS (ATLM)
                    </span>
                    <span className="text-xs text-slate-300">
                      {pipettePhase === 'idle' && activeLevel.pipettePrompt}
                      {pipettePhase === 'moving' && 'Mengarahkan mikropipet ke mulut tabung...'}
                      {pipettePhase === 'dropping' && 'Meneteskan 50 µL ekstrak DNA...'}
                      {pipettePhase === 'done' && '✓ DNA berhasil masuk ke tabung ekstraksi!'}
                    </span>
                  </div>

                  <div
                    onClick={handleStartPipette}
                    className={`relative h-72 sm:h-80 rounded-xl border border-slate-700/80 bg-gradient-to-b from-slate-900/70 via-[#0d1c33]/80 to-slate-950 overflow-hidden flex items-end justify-center pb-6 ${
                      pipettePhase === 'idle' ? 'cursor-pointer' : 'cursor-default'
                    }`}
                  >
                    {pipettePhase === 'done' && (
                      <motion.div
                        initial={{ scale: 0.5, opacity: 0 }}
                        animate={{ scale: [1, 1.25, 1], opacity: [0.4, 0.75, 0.4] }}
                        transition={{ duration: 1.5, repeat: Infinity }}
                        className="absolute bottom-10 w-44 h-44 rounded-full bg-emerald-400/25 blur-2xl pointer-events-none"
                      />
                    )}

                    {pipettePhase === 'idle' && (
                      <motion.div
                        animate={{ scale: [0.9, 1.25, 0.9], opacity: [0.85, 0.3, 0.85] }}
                        transition={{ duration: 1.2, repeat: Infinity }}
                        className="absolute bottom-36 z-20 px-3 py-1 rounded-full bg-cyan-500/20 border-2 border-cyan-300 text-[11px] font-black text-cyan-200 pointer-events-none"
                      >
                        KLIK TABUNG INI
                      </motion.div>
                    )}

                    <AnimatePresence>
                      {pipettePhase === 'dropping' && (
                        <motion.div
                          initial={{ y: -155, opacity: 1, scale: 0.8 }}
                          animate={{ y: -45, opacity: [1, 1, 0], scale: [1, 1.3, 0.5] }}
                          transition={{ duration: 0.65, ease: 'easeIn' }}
                          className="absolute bottom-14 z-20 w-4 h-6 rounded-full bg-cyan-300 shadow-[0_0_18px_rgba(34,211,238,1)] pointer-events-none"
                        />
                      )}
                    </AnimatePresence>

                    <motion.img
                      src="/rak-tabung.png"
                      alt="Tabung Ekstraksi"
                      animate={pipettePhase === 'done' ? { scale: [1, 1.05, 1] } : {}}
                      className="w-44 sm:w-52 h-44 sm:h-52 object-contain relative z-10 drop-shadow-[0_12px_18px_rgba(0,0,0,0.7)]"
                    />

                    <motion.img
                      src="/tangan-pipet.png"
                      alt="Tangan ATLM Memegang Mikropipet"
                      initial={{ x: 135, y: -70, rotate: 12 }}
                      animate={
                        pipettePhase === 'idle'
                          ? { x: [130, 140, 130], y: [-65, -75, -65], rotate: 12 }
                          : pipettePhase === 'moving'
                          ? { x: 58, y: -108, rotate: -4 }
                          : pipettePhase === 'dropping'
                          ? { x: 58, y: -96, rotate: -8 }
                          : { x: 165, y: -90, rotate: 18, opacity: 0.75 }
                      }
                      transition={
                        pipettePhase === 'idle'
                          ? { duration: 2.2, repeat: Infinity, ease: 'easeInOut' }
                          : { duration: 0.55, ease: 'easeInOut' }
                      }
                      className="w-48 sm:w-56 h-48 sm:h-56 object-contain absolute bottom-16 z-30 pointer-events-none drop-shadow-[0_15px_20px_rgba(0,0,0,0.6)]"
                    />
                  </div>

                  <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
                    {pipettePhase === 'idle' ? (
                      <motion.button
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={handleStartPipette}
                        className="px-6 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-xs sm:text-sm uppercase tracking-wider shadow-[0_0_20px_rgba(6,182,212,0.45)]"
                      >
                        Teteskan DNA Sekarang
                      </motion.button>
                    ) : (
                      <span className="text-xs font-bold text-emerald-400">
                        {pipettePhase === 'done' ? '✓ Tabung siap masuk ke tahap berikutnya' : 'Sedang memproses...'}
                      </span>
                    )}

                    <motion.button
                      whileHover={pipettePhase === 'done' ? { scale: 1.04 } : {}}
                      whileTap={pipettePhase === 'done' ? { scale: 0.96 } : {}}
                      disabled={pipettePhase !== 'done'}
                      onClick={() => {
                        playClick();
                        setLabStep(3);
                      }}
                      className={`px-7 py-2.5 rounded-xl font-bold text-sm ${
                        pipettePhase === 'done'
                          ? 'bg-blue-600 hover:bg-blue-500 text-white shadow-lg'
                          : 'bg-slate-800 text-slate-500 cursor-not-allowed'
                      }`}
                    >
                      Lanjut Susun Prosedur →
                    </motion.button>
                  </div>
                </motion.div>
              )}

              {/* TAHAP 3: DRAG & REORDER */}
              {labStep === 3 && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={
                    wrongCardId === 'order'
                      ? { x: [-8, 8, -8, 8, 0], opacity: 1, scale: 1 }
                      : { opacity: 1, scale: 1 }
                  }
                  className="bg-slate-900/90 backdrop-blur-xs border border-slate-700 rounded-2xl p-5 sm:p-6 max-w-2xl mx-auto"
                >
                  <p className="text-xs sm:text-sm text-slate-200 mb-4">
                    <strong>Tahan &amp; geser</strong> kartu ke atas atau ke bawah untuk langsung menukar posisinya hingga urut dari <strong>Step 1 sampai Step 4</strong>:
                  </p>

                  <Reorder.Group
                    axis="y"
                    values={orderedSteps}
                    onReorder={(next) => {
                      playClick();
                      setOrderedSteps(next);
                    }}
                    className="space-y-3 mb-6"
                  >
                    {orderedSteps.map((st, idx) => (
                      <Reorder.Item
                        key={st}
                        value={st}
                        whileDrag={{
                          scale: 1.03,
                          boxShadow: '0 12px 30px rgba(59,130,246,0.35)',
                          zIndex: 50,
                        }}
                        className="flex items-center gap-3 sm:gap-4 p-3 sm:p-3.5 rounded-xl bg-slate-950/90 border-2 border-slate-700 hover:border-blue-400 cursor-grab active:cursor-grabbing transition-colors touch-none"
                      >
                        <div className="w-14 shrink-0 text-center">
                          <span className="block text-[10px] font-black uppercase text-blue-400">
                            STEP
                          </span>
                          <span className="text-lg font-black text-white">0{idx + 1}</span>
                        </div>

                        <div className="w-14 h-14 shrink-0 rounded-lg bg-slate-900 border border-slate-700/80 p-1.5 flex items-center justify-center">
                          <img
                            src={stepMeta[st].img}
                            alt={st}
                            className="w-full h-full object-contain pointer-events-none"
                          />
                        </div>

                        <div className="flex-1 min-w-0">
                          <p className="font-black text-sm sm:text-base text-white truncate">{st}</p>
                          <p className="text-[11px] sm:text-xs text-slate-400 line-clamp-1">
                            {stepMeta[st].desc}
                          </p>
                        </div>

                        <div className="px-2 text-slate-400 text-lg font-bold shrink-0">⋮⋮</div>
                      </Reorder.Item>
                    ))}
                  </Reorder.Group>

                  <div className="flex justify-end">
                    <motion.button
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => {
                        const ok = correctOrder.every((v, i) => v === orderedSteps[i]);
                        if (ok) {
                          playSuccess();
                          setTotalScore((p) => p + 20000);
                          notifyLab('success', 'Urutan tahapan DNA tepat!');
                          setTimeout(() => setLabStep(4), 850);
                        } else {
                          playError();
                          triggerWrongCard('order');
                          setTotalScore((p) => Math.max(0, p - 2000));
                          notifyLab('error', 'Urutan belum tepat! (Ekstraksi → Kuantifikasi → PCR → Elektroforesis)');
                        }
                      }}
                      className="w-full sm:w-auto px-7 py-2.5 rounded-xl font-bold text-sm bg-blue-600 hover:bg-blue-500 text-white shadow-lg"
                    >
                      Verifikasi Urutan →
                    </motion.button>
                  </div>
                </motion.div>
              )}

              {/* TAHAP 4: PILIH METODE */}
              {labStep === 4 && !isRunningPCR && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
                  {[
                    {
                      id: 'ELISA',
                      img: '/alat-elisa.png',
                      desc: 'Deteksi antigen/antibodi berbasis reaksi enzim.',
                    },
                    {
                      id: 'PCR',
                      img: '/mesin-pcr.png',
                      desc: 'Menggandakan jutaan salinan DNA target secara cepat.',
                    },
                    {
                      id: 'Kultur',
                      img: '/alat-kultur.png',
                      desc: 'Menumbuhkan koloni bakteri pada media agar.',
                    },
                  ].map((m, idx) => (
                    <motion.button
                      key={m.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={
                        wrongCardId === m.id
                          ? { x: [-8, 8, -8, 8, 0], opacity: 1, y: 0 }
                          : { opacity: 1, y: 0 }
                      }
                      transition={{ delay: idx * 0.08 }}
                      whileHover={{ y: -6, scale: 1.03 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => {
                        if (m.id === 'PCR') {
                          startPCRAnimation();
                        } else {
                          playError();
                          triggerWrongCard(m.id);
                          setTotalScore((p) => Math.max(0, p - 2000));
                          notifyLab('error', 'Bukan metode amplifikasi DNA. Coba pilih alat lainnya!');
                        }
                      }}
                      className={`p-5 rounded-2xl bg-slate-900/90 backdrop-blur-xs border-2 text-center flex flex-col items-center transition-colors shadow-xl ${
                        wrongCardId === m.id
                          ? 'border-red-500 bg-red-950/70'
                          : 'border-slate-600/80 hover:border-cyan-400 hover:bg-slate-800/90'
                      }`}
                    >
                      <div className="w-32 h-32 mb-3 flex items-center justify-center rounded-xl bg-slate-950/60 p-2 border border-slate-700/70">
                        <img
                          src={m.img}
                          alt={m.id}
                          className="w-28 h-28 object-contain drop-shadow-[0_8px_12px_rgba(0,0,0,0.6)]"
                        />
                      </div>
                      <p className="font-black text-white text-base mb-1">{m.id}</p>
                      <p className="text-xs text-slate-300 leading-relaxed">{m.desc}</p>
                    </motion.button>
                  ))}
                </div>
              )}

              {/* OVERLAY ANIMASI MESIN THERMAL CYCLER PCR BERGERAK */}
              {isRunningPCR && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.92 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="bg-slate-950/95 border-2 border-cyan-500/70 rounded-2xl p-6 max-w-lg mx-auto text-center shadow-[0_0_35px_rgba(6,182,212,0.35)]"
                >
                  <div className="relative w-40 h-40 mx-auto mb-3 flex items-center justify-center">
                    <motion.div
                      animate={{ scale: [0.9, 1.15, 0.9], opacity: [0.3, 0.7, 0.3] }}
                      transition={{ duration: 1, repeat: Infinity }}
                      className="absolute inset-2 rounded-full bg-cyan-400/25 blur-xl pointer-events-none"
                    />
                    <motion.img
                      src="/mesin-pcr.png"
                      alt="Mesin PCR Forensik"
                      animate={{
                        x: [-1.5, 1.5, -1.5, 1.5, 0],
                        y: [0, -2, 0, -1, 0],
                        rotate: [-0.8, 0.8, -0.8],
                      }}
                      transition={{ duration: 0.25, repeat: Infinity }}
                      className="w-36 h-36 object-contain relative z-10 drop-shadow-[0_10px_15px_rgba(0,0,0,0.6)]"
                    />
                  </div>

                  <p className="text-xs font-black uppercase tracking-widest text-cyan-400 mb-1 animate-pulse">
                    THERMAL CYCLER &amp; CENTRIFUGE RUNNING...
                  </p>
                  <p className="text-xl sm:text-2xl font-mono font-black text-white mb-1">
                    {pcrProgress < 35 ? '95°C • Denaturasi' : pcrProgress < 70 ? '55°C • Annealing' : '72°C • Ekstensi'}
                  </p>
                  <p className="text-xs text-slate-400 font-mono mb-4">
                    Salinan DNA: {(pcrProgress * 12500).toLocaleString()} copies
                  </p>
                  <div className="w-full h-3 bg-slate-800 rounded-full overflow-hidden border border-slate-700">
                    <motion.div
                      animate={{ width: `${pcrProgress}%` }}
                      className="h-full bg-gradient-to-r from-blue-500 via-cyan-400 to-emerald-400"
                    />
                  </div>
                  <p className="text-xs font-bold text-cyan-300 mt-2">{pcrProgress}%</p>
                </motion.div>
              )}
            </motion.div>
          )}

          {/* 5. IDENTIFIKASI KORBAN / TERSANGKA */}
          {view === 'scene_identify' && (
            <motion.div
              key="identify"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="p-5 sm:p-7 min-h-[480px] bg-cover bg-center"
              style={{
                backgroundImage: `linear-gradient(to bottom, rgba(7,19,34,0.82), rgba(7,19,34,0.95)), url('/rs-forensik.png')`,
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-3 mb-5 border-b border-cyan-500/30 pb-3">
                <div className="flex items-center gap-3">
                  <img
                    src="/maya.png"
                    alt="Dr. Maya"
                    className="w-12 h-12 rounded-full object-cover border-2 border-cyan-400 shadow-[0_0_15px_rgba(34,211,238,0.4)]"
                  />
                  <div>
                    <span className="inline-block bg-cyan-500/20 border border-cyan-400/40 text-cyan-300 text-[10px] font-black uppercase tracking-widest px-2 py-0.5 rounded mb-1">
                      {activeLevel.identifyUnit}
                    </span>
                    <h2 className="text-lg sm:text-xl font-black text-white">
                      {activeLevel.identifyTitle}
                    </h2>
                  </div>
                </div>
                <span className="text-xs font-mono text-emerald-400 bg-emerald-950/80 border border-emerald-500/40 px-2.5 py-1 rounded">
                  ● MONITOR LIVE
                </span>
              </div>

              <div className="bg-[#071525]/95 border-2 border-cyan-500/60 rounded-xl p-4 mb-5 shadow-[0_0_25px_rgba(6,182,212,0.2)]">
                <div className="flex flex-wrap justify-between items-center gap-2 mb-2">
                  <p className="text-xs font-black text-cyan-300 uppercase tracking-wider">
                    {activeLevel.identifySampleLabel}
                  </p>
                  <span className="text-[11px] font-mono text-slate-400">
                    {activeLevel.identifySourceTag}
                  </span>
                </div>
                <DnaGraph points={activeLevel.victimWave} color="#22d3ee" scan={true} />
              </div>

              <AnimatePresence>
                {wrongCandidate && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="mb-4 px-4 py-2.5 rounded-lg bg-red-950/90 border border-red-500/70 text-red-200 text-xs font-bold"
                  >
                    ✗ HASIL NEGATIF: Pola puncak DNA {wrongCandidate} tidak cocok dengan sampel TKP. Periksa posisi puncak tertinggi!
                  </motion.div>
                )}
              </AnimatePresence>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {activeLevel.candidates.map((cand, idx) => (
                  <motion.div
                    key={cand.id}
                    initial={{ opacity: 0, y: 18 }}
                    animate={
                      wrongCardId === cand.id
                        ? { x: [-8, 8, -8, 8, 0], opacity: 1, y: 0 }
                        : { opacity: 1, y: 0 }
                    }
                    transition={{ delay: idx * 0.1 }}
                    whileHover={{ y: -4 }}
                    className={`bg-slate-950/90 backdrop-blur-xs border-2 rounded-xl p-4 flex flex-col justify-between transition-colors ${
                      wrongCardId === cand.id
                        ? 'border-red-500'
                        : 'border-cyan-900/80 hover:border-cyan-400'
                    }`}
                  >
                    <div>
                      <div className="flex justify-between items-center gap-1 mb-2">
                        <span className="text-[10px] font-mono font-bold text-cyan-400 bg-cyan-950 px-2 py-0.5 rounded">
                          {cand.badge}
                        </span>
                        <span className="text-[10px] font-mono text-slate-400 truncate">
                          {cand.sampleType}
                        </span>
                      </div>
                      <p className="font-black text-sm text-white mb-1">{cand.name}</p>
                      <p className="text-[11px] text-slate-400 leading-relaxed mb-3 min-h-[32px]">
                        {cand.note}
                      </p>
                      <DnaGraph points={cand.wave} color="#f59e0b" />
                    </div>
                    <motion.button
                      whileHover={{ scale: 1.03 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => {
                        if (cand.isMatch) {
                          setTotalScore((p) => p + 30000);
                          setStars(3);
                          setView('solved');
                        } else {
                          playError();
                          triggerWrongCard(cand.id);
                          setWrongCandidate(cand.name);
                          setTotalScore((p) => Math.max(0, p - 5000));
                        }
                      }}
                      className={`mt-4 w-full py-2.5 rounded-lg text-white font-black text-xs uppercase tracking-wider shadow ${
                        currentLevelId === 1
                          ? 'bg-cyan-600 hover:bg-cyan-500'
                          : 'bg-rose-600 hover:bg-rose-500'
                      }`}
                    >
                      {activeLevel.identifyBtnText}
                    </motion.button>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}

          {/* 6. CASE SOLVED */}
          {view === 'solved' && (
            <motion.div
              key="solved"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-6 sm:p-10 text-center max-w-2xl mx-auto"
            >
              <motion.div
                initial={{ scale: 2.8, opacity: 0, rotate: -15 }}
                animate={{ scale: 1, opacity: 1, rotate: -2 }}
                transition={{ type: 'spring', stiffness: 260, damping: 16 }}
                className="inline-block border-4 border-amber-400 bg-amber-500/20 text-amber-300 font-black text-2xl sm:text-4xl tracking-[0.2em] px-6 py-2.5 rounded-xl mb-6 shadow-[0_0_30px_rgba(251,191,36,0.35)]"
              >
                CASE SOLVED!
              </motion.div>

              <div className="flex justify-center items-center gap-4 mb-5">
                <motion.img
                  initial={{ x: -30, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.25 }}
                  src="/Raka.png"
                  alt="Inspektur Raka"
                  className="w-16 h-16 rounded-full object-cover border-2 border-blue-400"
                />
                <motion.img
                  initial={{ x: 30, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.25 }}
                  src="/maya.png"
                  alt="Dr. Maya"
                  className="w-16 h-16 rounded-full object-cover border-2 border-emerald-400"
                />
              </div>

              <div className="flex justify-center gap-2 text-3xl text-amber-400 mb-3">
                {[0, 1, 2].map((i) => (
                  <motion.span
                    key={i}
                    initial={{ scale: 0, rotate: -45 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ delay: 0.4 + i * 0.18, type: 'spring', bounce: 0.6 }}
                  >
                    ★
                  </motion.span>
                ))}
              </div>

              <h2 className="text-xl sm:text-2xl font-black text-white mb-2">
                {activeLevel.solvedHeading}
              </h2>
              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed mb-5">
                {activeLevel.solvedDesc}
              </p>

              {currentLevelId === 1 && (
                <div className="mb-6 inline-block bg-emerald-950/80 border border-emerald-500/60 text-emerald-300 text-xs font-bold px-4 py-2 rounded-lg">
                  ✓ Level 2 (Kasus Pembunuhan) kini sudah terbuka!
                </div>
              )}

              <div>
                <motion.div
                  initial={{ scale: 0.85, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.65 }}
                  className="bg-slate-900 border border-slate-700 rounded-xl p-5 mb-7 inline-block min-w-[240px]"
                >
                  <p className="text-xs uppercase font-bold text-slate-400">Total Skor Kasus</p>
                  <p className="text-4xl font-black text-amber-400 tabular-nums mt-1">
                    {displayScore.toLocaleString()}
                  </p>
                </motion.div>
              </div>

              <div className="flex flex-col sm:flex-row justify-center gap-3">
                {currentLevelId === 1 ? (
                  <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={() => startLevel(2)}
                    className="px-7 py-3 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-sm shadow-lg"
                  >
                    Lanjut ke Level 2 (Pembunuhan) →
                  </motion.button>
                ) : (
                  <motion.button
                    whileHover={{ scale: 1.04 }}
                    whileTap={{ scale: 0.96 }}
                    onClick={openOutro}
                    className="px-7 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-sm shadow-[0_0_25px_rgba(16,185,129,0.35)]"
                  >
                    Lihat Penutup &amp; Ucapan Terima Kasih →
                  </motion.button>
                )}
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    playClick();
                    setView('level_select');
                  }}
                  className="px-7 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-bold text-sm"
                >
                  Pilih Level
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.04 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => {
                    playClick();
                    onBackToMenu();
                  }}
                  className="px-7 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-bold text-sm"
                >
                  Menu Utama
                </motion.button>
              </div>
            </motion.div>
          )}

          {/* 7. OUTRO: EPILOG DIALOG & UCAPAN TERIMA KASIH */}
          {view === 'outro' && (
            <motion.div
              key={`outro_${outroStep}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="relative min-h-[500px] bg-cover bg-center"
              style={{
                backgroundImage: `linear-gradient(to bottom, rgba(7,15,29,0.72), rgba(7,13,25,0.96)), url('/rs-forensik.png')`,
              }}
            >
              {/* BAGIAN A: EPILOG DIALOG RAKA & DR. MAYA */}
              {outroStep === 'dialogue' && (
                <div className="min-h-[500px] flex flex-col justify-between p-5 sm:p-7">
                  <div className="flex justify-between items-center z-10">
                    <span className="bg-emerald-500/20 border border-emerald-400/50 text-emerald-300 text-xs font-black px-3 py-1 rounded uppercase tracking-widest shadow">
                      Epilog • Penutupan Kasus
                    </span>
                    <motion.button
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={() => {
                        playClick();
                        setOutroStep('thanks');
                      }}
                      className="text-xs font-bold text-slate-200 hover:text-white px-3 py-1.5 rounded bg-slate-900/80 border border-slate-600"
                    >
                      SKIP ⏭
                    </motion.button>
                  </div>

                  <div className="flex justify-around items-end my-4 z-10">
                    <motion.div
                      animate={
                        OUTRO_DIALOGUES[outroIdx].side === 'left'
                          ? { y: [0, -6, 0], scale: 1.06, opacity: 1 }
                          : { y: 0, scale: 0.92, opacity: 0.45 }
                      }
                      transition={{ duration: 0.45 }}
                      className="flex flex-col items-center"
                    >
                      <img
                        src="/Raka.png"
                        alt="Inspektur Raka"
                        className={`w-28 h-28 sm:w-36 sm:h-36 rounded-2xl object-cover border-4 shadow-2xl ${
                          OUTRO_DIALOGUES[outroIdx].side === 'left'
                            ? 'border-blue-400 shadow-[0_0_25px_rgba(59,130,246,0.5)]'
                            : 'border-slate-700 grayscale-[45%]'
                        }`}
                      />
                      <span className="mt-2 text-xs font-black bg-slate-950/85 px-2.5 py-0.5 rounded text-blue-300">
                        Inspektur Raka
                      </span>
                    </motion.div>

                    <motion.div
                      animate={
                        OUTRO_DIALOGUES[outroIdx].side === 'right'
                          ? { y: [0, -6, 0], scale: 1.06, opacity: 1 }
                          : { y: 0, scale: 0.92, opacity: 0.45 }
                      }
                      transition={{ duration: 0.45 }}
                      className="flex flex-col items-center"
                    >
                      <img
                        src="/maya.png"
                        alt="Dr. Maya"
                        className={`w-28 h-28 sm:w-36 sm:h-36 rounded-2xl object-cover border-4 shadow-2xl ${
                          OUTRO_DIALOGUES[outroIdx].side === 'right'
                            ? 'border-emerald-400 shadow-[0_0_25px_rgba(16,185,129,0.5)]'
                            : 'border-slate-700 grayscale-[45%]'
                        }`}
                      />
                      <span className="mt-2 text-xs font-black bg-slate-950/85 px-2.5 py-0.5 rounded text-emerald-300">
                        Dr. Maya (ATLM)
                      </span>
                    </motion.div>
                  </div>

                  <motion.div
                    key={`outro_dlg_${outroIdx}`}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-slate-950/95 border-2 border-emerald-500/60 rounded-xl p-5 shadow-2xl z-10"
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <span className="bg-emerald-600 text-white text-xs font-black px-2.5 py-0.5 rounded uppercase">
                        {OUTRO_DIALOGUES[outroIdx].speaker}
                      </span>
                      <span className="text-xs text-slate-400">
                        {OUTRO_DIALOGUES[outroIdx].role}
                      </span>
                    </div>
                    <p className="text-sm sm:text-base text-slate-100 leading-relaxed mb-4 min-h-[52px]">
                      "{typedText}"
                    </p>
                    <div className="flex justify-end">
                      <motion.button
                        whileHover={{ scale: 1.04 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => {
                          playClick();
                          if (outroIdx < OUTRO_DIALOGUES.length - 1) setOutroIdx(outroIdx + 1);
                          else setOutroStep('thanks');
                        }}
                        className="px-6 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs sm:text-sm uppercase tracking-wider shadow-lg"
                      >
                        {outroIdx < OUTRO_DIALOGUES.length - 1
                          ? 'Lanjut ▶'
                          : 'Buka Ucapan Terima Kasih ▶'}
                      </motion.button>
                    </div>
                  </motion.div>
                </div>
              )}

              {/* BAGIAN B: LAYAR UCAPAN TERIMA KASIH & KREDIT */}
              {outroStep === 'thanks' && (
                <div className="p-6 sm:p-10 text-center max-w-3xl mx-auto flex flex-col items-center justify-center min-h-[500px]">
                  <motion.div
                    initial={{ scale: 0.7, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', bounce: 0.45 }}
                    className="inline-flex items-center gap-2 bg-emerald-500/15 border border-emerald-400/50 text-emerald-300 px-4 py-1.5 rounded-full text-[11px] font-mono font-bold tracking-[0.18em] uppercase mb-5"
                  >
                    ALL CASES CLOSED • MISSION ACCOMPLISHED
                  </motion.div>

                  {/* Logo UNJANI dengan Glow Halus */}
                  <motion.div
                    initial={{ y: -15, opacity: 0 }}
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
                    className="text-3xl sm:text-4xl font-black tracking-tight mb-3 bg-gradient-to-r from-white via-cyan-100 to-amber-200 bg-clip-text text-transparent"
                  >
                    Terima Kasih, Investigator!
                  </motion.h2>

                  <motion.p
                    initial={{ y: 12, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.3 }}
                    className="text-xs sm:text-sm text-slate-300 leading-relaxed max-w-xl mb-6"
                  >
                    Terima kasih telah menyelesaikan seluruh misi investigasi di{' '}
                    <strong className="text-white">Mystery Lab: Forensic Investigation</strong>.
                    Semoga simulasi ini memberikan gambaran nyata dan pengalaman seru mengenai
                    peran <strong className="text-cyan-300">Ahli Teknologi Laboratorium Medis (ATLM)</strong>{' '}
                    dalam pemeriksaan biologi molekuler dan forensik DNA.
                  </motion.p>

                  {/* Ringkasan 2 Kasus Selesai */}
                  <motion.div
                    initial={{ y: 15, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-3 w-full max-w-xl mb-6 text-left"
                  >
                    <div className="bg-slate-900/90 border border-emerald-500/40 rounded-xl p-3.5 flex items-center justify-between">
                      <div>
                        <p className="text-[10px] font-mono font-bold text-amber-400">CASE #001</p>
                        <p className="text-xs sm:text-sm font-black text-white">Kecelakaan Pesawat</p>
                        <p className="text-[11px] text-slate-400">Identifikasi DNA Gigi &amp; Tulang</p>
                      </div>
                      <span className="text-xs font-black text-emerald-300 bg-emerald-950/90 border border-emerald-500/40 px-2.5 py-1 rounded-full">
                        ✓ SOLVED
                      </span>
                    </div>

                    <div className="bg-slate-900/90 border border-emerald-500/40 rounded-xl p-3.5 flex items-center justify-between">
                      <div>
                        <p className="text-[10px] font-mono font-bold text-rose-400">CASE #002</p>
                        <p className="text-xs sm:text-sm font-black text-white">Kasus Pembunuhan</p>
                        <p className="text-[11px] text-slate-400">Pencocokan DNA Bercak Darah</p>
                      </div>
                      <span className="text-xs font-black text-emerald-300 bg-emerald-950/90 border border-emerald-500/40 px-2.5 py-1 rounded-full">
                        ✓ SOLVED
                      </span>
                    </div>
                  </motion.div>

                  {/* Panel Kredit & Apresiasi */}
                  <motion.div
                    initial={{ y: 15, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ delay: 0.5 }}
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
                    transition={{ delay: 0.6 }}
                    className="flex flex-col sm:flex-row justify-center gap-3 w-full sm:w-auto"
                  >
                    <motion.button
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => {
                        playClick();
                        onBackToMenu();
                      }}
                      className="px-7 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-sm shadow-[0_0_20px_rgba(6,182,212,0.3)]"
                    >
                      Kembali ke Menu Utama
                    </motion.button>
                    <motion.button
                      whileHover={{ scale: 1.04 }}
                      whileTap={{ scale: 0.96 }}
                      onClick={() => {
                        playClick();
                        setView('level_select');
                      }}
                      className="px-7 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 text-white font-bold text-sm"
                    >
                      Pilih Level Lain
                    </motion.button>
                  </motion.div>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}