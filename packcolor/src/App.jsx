import React, { useState, useRef, useEffect } from 'react';
import { 
  Home, BookOpen, PenTool, Image as ImageIcon, CheckCircle, 
  MessageSquare, Heart, Upload, ChevronRight, Play, RotateCcw,
  Type, User, LogOut, Loader2
} from 'lucide-react';
import { initializeApp } from 'firebase/app';
import { getAuth, signInWithCustomToken, signInAnonymously, onAuthStateChanged } from 'firebase/auth';
import { getFirestore, collection, doc, setDoc, getDoc, onSnapshot, addDoc, updateDoc, arrayUnion, increment } from 'firebase/firestore';

// --- Firebase Init ---
const firebaseConfig = {
  apiKey: "AIzaSyAJ5GbjYwSQjryE3Q_iG5fH07rsY4qTDT0",
  authDomain: "packcolor-edu.firebaseapp.com",
  projectId: "packcolor-edu",
  storageBucket: "packcolor-edu.firebasestorage.app",
  messagingSenderId: "362851366404",
  appId: "1:362851366404:web:4507622791fed25f7c6751",
  measurementId: "G-FZXMQ6K240"
};
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = firebaseConfig.projectId; // ใช้ projectId ของคุณเป็นโฟลเดอร์หลักในการเก็บข้อมูล

// --- Data Models ---
const questions = [
  {
    id: 1,
    question: "สีใดมักใช้สื่อถึงความเป็นธรรมชาติ ออร์แกนิก และสิ่งแวดล้อม?",
    options: ["สีแดง (Red)", "สีเขียว (Green)", "สีม่วง (Purple)", "สีดำ (Black)"],
    answer: 1
  },
  {
    id: 2,
    question: "ระบบสีใดที่เหมาะสมที่สุดและเป็นมาตรฐานสำหรับการพิมพ์บรรจุภัณฑ์?",
    options: ["RGB", "HEX", "CMYK", "HSL"],
    answer: 2
  },
  {
    id: 3,
    question: "การใช้ 'สีแดง' ในบรรจุภัณฑ์อาหาร มักมีจุดประสงค์หลักเพื่ออะไร?",
    options: ["ทำให้ดูหรูหรา ราคาแพง", "สื่อถึงความเย็นสดชื่น", "กระตุ้นความอยากอาหารและดึงดูดสายตา", "ทำให้เด็กรู้สึกปลอดภัย"],
    answer: 2
  },
  {
    id: 4,
    question: "หากต้องการออกแบบบรรจุภัณฑ์เครื่องสำอางระดับพรีเมียม (Premium) คู่สีใดเหมาะสมที่สุด?",
    options: ["ดำ - ทอง", "เหลือง - เขียว", "ชมพู - ฟ้า", "ส้ม - ม่วง"],
    answer: 0
  },
  {
    id: 5,
    question: "ทฤษฎีสีคู่ตรงข้าม (Complementary Colors) คืออะไร?",
    options: ["สีที่อยู่ติดกันในวงล้อสี", "สีที่อยู่ตรงข้ามกันในวงล้อสี", "สีโทนร้อนทั้งหมด", "สีที่ผสมด้วยสีขาว"],
    answer: 1
  }
];

// --- Main Application Component ---
export default function App() {
  const [currentPage, setCurrentPage] = useState('loading');
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const initAuth = async () => {
      try {
        // บังคับใช้ Anonymous Auth สำหรับโปรเจกต์ Firebase ของคุณเอง
        await signInAnonymously(auth);
      } catch (error) {
        console.error("Authentication failed:", error);
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const profileRef = doc(db, 'artifacts', appId, 'users', currentUser.uid, 'profile', 'main');
        const snap = await getDoc(profileRef);
        if (snap.exists()) {
          setProfile(snap.data());
          setCurrentPage('home');
        } else {
          setCurrentPage('login');
        }
      } else {
        setCurrentPage('loading');
      }
    });
    return () => unsubscribe();
  }, []);

  const handleRegister = async (name, studentId) => {
    setCurrentPage('loading');
    const profileData = { name, studentId, preTestScore: null, postTestScore: null };
    await setDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'main'), profileData);
    setProfile(profileData);
    setCurrentPage('home');
  };

  const updateScore = async (type, score) => {
    const field = type === 'pre' ? 'preTestScore' : 'postTestScore';
    await updateDoc(doc(db, 'artifacts', appId, 'users', user.uid, 'profile', 'main'), {
      [field]: score
    });
    setProfile(prev => ({ ...prev, [field]: score }));
  };

  const handleLogout = () => {
    // ในระบบจริงจะเป็นการ SignOut แต่ในสภาพแวดล้อมจำลองนี้เราใช้วิธีล้างค่า State โปรไฟล์ออกเพื่อให้กรอกชื่อใหม่ได้
    setProfile(null);
    setCurrentPage('login');
  };

  const navigate = (page) => {
    setCurrentPage(page);
    window.scrollTo(0, 0);
  };

  if (currentPage === 'loading') {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <div className="flex flex-col items-center text-indigo-600">
          <Loader2 className="w-12 h-12 animate-spin mb-4" />
          <p className="font-semibold animate-pulse">กำลังโหลดข้อมูลระบบ...</p>
        </div>
      </div>
    );
  }

  if (currentPage === 'login') {
    return <AuthPage onLogin={handleRegister} />;
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 flex flex-col">
      {/* Navigation Bar */}
      <nav className="bg-indigo-600 text-white shadow-lg sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4">
          <div className="flex justify-between items-center py-3">
            <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('home')}>
              <div className="bg-white/20 p-2 rounded-lg hidden sm:block">
                <PenTool className="w-6 h-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-bold leading-tight">วิชาการออกแบบกราฟิกบรรจุภัณฑ์</span>
                <span className="text-xs font-medium text-indigo-200">วิทยาลัยเทคโนโลยีเมืองชลพณิชยการ MCC</span>
              </div>
            </div>
            
            {/* Desktop Menu */}
            <div className="hidden lg:flex items-center space-x-1">
              <NavButton active={currentPage === 'home'} onClick={() => navigate('home')} icon={<Home />} text="หน้าหลัก" />
              <NavButton active={currentPage === 'pretest'} onClick={() => navigate('pretest')} icon={<CheckCircle />} text="ก่อนเรียน" />
              <NavButton active={currentPage === 'lessons'} onClick={() => navigate('lessons')} icon={<BookOpen />} text="เนื้อหา" />
              <NavButton active={currentPage === 'workshop'} onClick={() => navigate('workshop')} icon={<PenTool />} text="Workshop" />
              <NavButton active={currentPage === 'posttest'} onClick={() => navigate('posttest')} icon={<CheckCircle />} text="หลังเรียน" />
              <NavButton active={currentPage === 'submissions'} onClick={() => navigate('submissions')} icon={<ImageIcon />} text="ห้องส่งงาน" />
              
              <div className="ml-4 pl-4 border-l border-indigo-400 flex items-center gap-2">
                <div className="bg-indigo-800 p-1.5 rounded-full"><User size={16} /></div>
                <span className="text-sm font-medium">{profile?.name}</span>
                <button onClick={handleLogout} className="text-indigo-200 hover:text-white ml-2 transition-colors" title="ลงชื่อออก">
                  <LogOut size={18} />
                </button>
              </div>
            </div>
          </div>
        </div>
        {/* Mobile Menu (Scrollable) */}
        <div className="lg:hidden flex overflow-x-auto bg-indigo-700 p-2 space-x-2 items-center">
          <MobileNavBtn active={currentPage === 'home'} onClick={() => navigate('home')} text="หน้าหลัก" />
          <MobileNavBtn active={currentPage === 'pretest'} onClick={() => navigate('pretest')} text="ก่อนเรียน" />
          <MobileNavBtn active={currentPage === 'lessons'} onClick={() => navigate('lessons')} text="เนื้อหา" />
          <MobileNavBtn active={currentPage === 'workshop'} onClick={() => navigate('workshop')} text="Workshop" />
          <MobileNavBtn active={currentPage === 'posttest'} onClick={() => navigate('posttest')} text="หลังเรียน" />
          <MobileNavBtn active={currentPage === 'submissions'} onClick={() => navigate('submissions')} text="ส่งงาน" />
        </div>
      </nav>

      {/* Main Content Area */}
      <main className="max-w-6xl mx-auto px-4 py-8 flex-grow w-full">
        {currentPage === 'home' && <HomePage onStart={() => navigate('pretest')} profile={profile} />}
        {currentPage === 'pretest' && <QuizPage type="pre" score={profile?.preTestScore} updateScore={updateScore} onNext={() => navigate('lessons')} />}
        {currentPage === 'lessons' && <LessonsPage onNext={() => navigate('workshop')} />}
        {currentPage === 'workshop' && <WorkshopPage onNext={() => navigate('posttest')} />}
        {currentPage === 'posttest' && <QuizPage type="post" score={profile?.postTestScore} updateScore={updateScore} preScore={profile?.preTestScore} onNext={() => navigate('submissions')} />}
        {currentPage === 'submissions' && <SubmissionRoom user={user} profile={profile} />}
      </main>

      {/* Footer */}
      <footer className="bg-slate-800 text-slate-300 py-6 text-center mt-auto">
        <p>© 2026 Packaging Design Masterclass. Interactive E-Learning Module.</p>
        <p className="text-xs text-slate-500 mt-2">เข้าระบบโดย: {profile?.name} (รหัส: {profile?.studentId})</p>
      </footer>
    </div>
  );
}

// --- Helper Components ---
const NavButton = ({ active, onClick, icon, text }) => (
  <button 
    onClick={onClick}
    className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors duration-200
      ${active ? 'bg-indigo-800 text-white font-semibold' : 'hover:bg-indigo-500 text-indigo-100'}`}
  >
    {React.cloneElement(icon, { className: 'w-4 h-4' })}
    {text}
  </button>
);

const MobileNavBtn = ({ active, onClick, text }) => (
  <button 
    onClick={onClick}
    className={`whitespace-nowrap px-3 py-1.5 rounded-full text-sm font-medium transition-colors
      ${active ? 'bg-white text-indigo-700' : 'bg-indigo-600 text-white hover:bg-indigo-500'}`}
  >
    {text}
  </button>
);

// --- Pages ---

const HomePage = ({ onStart, profile }) => (
  <div className="flex flex-col items-center justify-center min-h-[70vh] text-center animate-fade-in">
    <div className="w-24 h-24 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mb-6 shadow-lg">
      <PenTool size={48} />
    </div>
    <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 mb-4 tracking-tight">
      การใช้สีในการออกแบบบรรจุภัณฑ์
    </h1>
    <p className="text-xl text-slate-600 mb-8 max-w-2xl leading-relaxed">
      ยินดีต้อนรับคุณ <span className="font-bold text-indigo-600">{profile?.name}</span><br/>
      เรียนรู้หลักการใช้สี จิตวิทยาของสี และระบบสีสำหรับการพิมพ์ เพื่อสร้างสรรค์บรรจุภัณฑ์ที่โดดเด่น ดึงดูดลูกค้า และสื่อสารแบรนด์ได้อย่างมีประสิทธิภาพ
    </p>
    
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10 w-full max-w-4xl text-left">
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <BookOpen className="text-indigo-500 mb-3 w-8 h-8" />
        <h3 className="font-bold text-lg mb-2">ทฤษฎีอัดแน่น</h3>
        <p className="text-slate-600 text-sm">เข้าใจหลักการตั้งแต่พื้นฐาน CMYK/RGB จนถึงจิตวิทยาสี</p>
      </div>
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <PenTool className="text-indigo-500 mb-3 w-8 h-8" />
        <h3 className="font-bold text-lg mb-2">Workshop 3D</h3>
        <p className="text-slate-600 text-sm">ทดลองเปลี่ยนสีกล่องบรรจุภัณฑ์ 3 มิติแบบ Real-time</p>
      </div>
      <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
        <ImageIcon className="text-indigo-500 mb-3 w-8 h-8" />
        <h3 className="font-bold text-lg mb-2">ส่งงาน & โชว์ผลงาน</h3>
        <p className="text-slate-600 text-sm">พื้นที่แชร์ผลงาน รับฟังความคิดเห็นและกดไลก์เป็นกำลังใจ</p>
      </div>
    </div>

    <button 
      onClick={onStart}
      className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-full text-lg font-bold transition-all shadow-lg hover:shadow-xl hover:-translate-y-1"
    >
      <Play className="fill-current" /> {profile?.preTestScore !== null ? 'ทบทวนแบบทดสอบก่อนเรียน' : 'เริ่มทำแบบทดสอบก่อนเรียน'}
    </button>
  </div>
);

const QuizPage = ({ type, score, updateScore, onNext, preScore }) => {
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState({});
  const [isSubmitted, setIsSubmitted] = useState(score !== null && score !== undefined);
  const [isSaving, setIsSaving] = useState(false);

  // Sync state if score prop is loaded later
  useEffect(() => {
    if (score !== null && score !== undefined) {
      setIsSubmitted(true);
    }
  }, [score]);

  const title = type === 'pre' ? 'แบบทดสอบก่อนเรียน (Pre-test)' : 'แบบทดสอบหลังเรียน (Post-test)';
  const desc = type === 'pre' ? 'วัดพื้นฐานความรู้ของคุณก่อนเข้าสู่บทเรียน' : 'วัดความเข้าใจของคุณหลังจากเรียนและทำ Workshop แล้ว';

  const handleSelect = (qId, optionIdx) => {
    if (isSubmitted) return;
    setAnswers({ ...answers, [qId]: optionIdx });
  };

  const handleSubmit = async () => {
    setIsSaving(true);
    let newScore = 0;
    questions.forEach(q => {
      if (answers[q.id] === q.answer) newScore++;
    });
    
    await updateScore(type, newScore);
    setIsSubmitted(true);
    setIsSaving(false);
  };

  const handleRetake = () => {
    setAnswers({});
    setIsSubmitted(false);
    setCurrentQ(0);
  };

  if (isSubmitted) {
    return (
      <div className="max-w-2xl mx-auto bg-white p-8 rounded-3xl shadow-sm border border-slate-100 text-center animate-fade-in">
        <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={40} />
        </div>
        <h2 className="text-3xl font-bold mb-2">ส่งคำตอบเรียบร้อย!</h2>
        <p className="text-slate-600 mb-6">คะแนนถูกบันทึกในระบบ Cloud ของคุณแล้ว</p>
        <div className="text-6xl font-black text-indigo-600 mb-8">
          {score} / {questions.length}
        </div>
        
        {type === 'post' && preScore !== null && preScore !== undefined && (
          <div className="mb-8 p-4 bg-indigo-50 rounded-xl text-indigo-800">
            <p className="font-medium">พัฒนาการของคุณ:</p>
            <p className="text-xl">คะแนนก่อนเรียน: {preScore} &rarr; คะแนนหลังเรียน: {score}</p>
            {score > preScore ? (
              <p className="text-green-600 font-bold mt-2">ยอดเยี่ยม! คุณเข้าใจเนื้อหาได้ดีมาก 🎉</p>
            ) : (
               <p className="text-orange-500 font-bold mt-2">ไม่เป็นไรครับ ลองทบทวนเนื้อหาอีกรอบได้นะ สู้ๆ! ✌️</p>
            )}
          </div>
        )}

        <div className="flex justify-center gap-4">
          <button onClick={handleRetake} className="px-6 py-3 rounded-xl font-semibold text-slate-600 bg-slate-100 hover:bg-slate-200 transition-colors flex items-center gap-2">
            <RotateCcw size={18} /> ทำใหม่
          </button>
          <button onClick={onNext} className="px-6 py-3 rounded-xl font-bold text-white bg-indigo-600 hover:bg-indigo-700 transition-colors flex items-center gap-2 shadow-md">
            {type === 'pre' ? 'เข้าสู่บทเรียน' : 'ไปห้องส่งงาน'} <ChevronRight size={18} />
          </button>
        </div>
      </div>
    );
  }

  const q = questions[currentQ];

  return (
    <div className="max-w-3xl mx-auto animate-fade-in">
      <div className="mb-8 text-center">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">{title}</h1>
        <p className="text-slate-500">{desc}</p>
      </div>

      <div className="bg-white p-6 md:p-10 rounded-3xl shadow-sm border border-slate-100 mb-6">
        <div className="flex justify-between items-center mb-6 text-sm font-medium text-slate-400">
          <span>คำถามข้อที่ {currentQ + 1} จาก {questions.length}</span>
          <span>ความคืบหน้า: {Math.round((Object.keys(answers).length / questions.length) * 100)}%</span>
        </div>
        
        {/* Progress Bar */}
        <div className="w-full bg-slate-100 h-2 rounded-full mb-8 overflow-hidden">
          <div 
            className="bg-indigo-500 h-full transition-all duration-300"
            style={{ width: `${((currentQ) / questions.length) * 100}%` }}
          />
        </div>

        <h3 className="text-xl md:text-2xl font-bold mb-6 text-slate-800 leading-snug">
          {q.id}. {q.question}
        </h3>

        <div className="space-y-3">
          {q.options.map((opt, idx) => {
            const isSelected = answers[q.id] === idx;
            return (
              <button
                key={idx}
                onClick={() => handleSelect(q.id, idx)}
                className={`w-full text-left p-4 rounded-xl border-2 transition-all duration-200 flex items-center justify-between
                  ${isSelected 
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-900 font-semibold shadow-sm' 
                    : 'border-slate-100 bg-white hover:border-indigo-200 hover:bg-slate-50 text-slate-700'}`}
              >
                <span>{opt}</span>
                {isSelected && <CheckCircle className="text-indigo-600 w-5 h-5" />}
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex justify-between items-center">
        <button
          onClick={() => setCurrentQ(prev => Math.max(0, prev - 1))}
          disabled={currentQ === 0}
          className="px-6 py-3 font-semibold text-slate-500 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-200 rounded-xl transition-colors"
        >
          ย้อนกลับ
        </button>
        
        {currentQ < questions.length - 1 ? (
          <button
            onClick={() => setCurrentQ(prev => prev + 1)}
            disabled={answers[q.id] === undefined}
            className="px-6 py-3 font-bold text-white bg-indigo-600 disabled:bg-slate-300 disabled:cursor-not-allowed hover:bg-indigo-700 rounded-xl transition-colors shadow-md flex items-center gap-2"
          >
            ข้อต่อไป <ChevronRight size={18} />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={Object.keys(answers).length < questions.length || isSaving}
            className="px-8 py-3 font-bold text-white bg-green-500 disabled:bg-slate-300 disabled:cursor-not-allowed hover:bg-green-600 rounded-xl transition-all shadow-md hover:shadow-lg flex items-center gap-2"
          >
            {isSaving ? <Loader2 className="animate-spin" size={18} /> : <CheckCircle size={18} />}
            {isSaving ? 'กำลังบันทึก...' : 'ส่งคำตอบ'}
          </button>
        )}
      </div>
    </div>
  );
};

const LessonsPage = ({ onNext }) => {
  return (
    <div className="max-w-4xl mx-auto animate-fade-in space-y-12">
      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold text-slate-900 mb-4">ทฤษฎีการใช้สี (Color Theory)</h1>
        <p className="text-lg text-slate-600">รากฐานสำคัญสู่การออกแบบบรรจุภัณฑ์ที่ทรงพลัง</p>
      </div>

      {/* Section 1 */}
      <section className="bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col md:flex-row gap-8 items-center">
        <div className="md:w-1/2">
          <h2 className="text-2xl font-bold text-indigo-700 mb-4 flex items-center gap-2">
            <BookOpen className="w-6 h-6" /> ระบบสี CMYK vs RGB
          </h2>
          <p className="text-slate-700 leading-relaxed mb-4">
            ในการออกแบบบรรจุภัณฑ์ สิ่งที่พลาดไม่ได้คือการตั้งค่า <strong>ระบบสี (Color Mode)</strong> 
          </p>
          <ul className="space-y-3">
            <li className="flex gap-3 bg-indigo-50 p-3 rounded-lg">
              <span className="font-bold text-indigo-600 w-16">CMYK</span>
              <span className="text-sm text-slate-700">คือระบบสีสำหรับการ <strong>"พิมพ์"</strong> (Cyan, Magenta, Yellow, Key/Black) สีเกิดจากการผสมหมึกเข้าด้วยกันทับบนกระดาษขาว</span>
            </li>
            <li className="flex gap-3 bg-slate-50 p-3 rounded-lg">
              <span className="font-bold text-slate-600 w-16">RGB</span>
              <span className="text-sm text-slate-700">คือระบบสีสำหรับการแสดงผลบน <strong>"หน้าจอ"</strong> (Red, Green, Blue) สีเกิดจากการส่องสว่างของแสง</span>
            </li>
          </ul>
          <p className="text-red-500 text-sm mt-4 font-semibold">* คำเตือน: หากออกแบบด้วย RGB แล้วไปพิมพ์ สีบนกล่องจะหม่นลงกว่าที่เห็นบนหน้าจอเสมอ!</p>
        </div>
        <div className="md:w-1/2 flex justify-center">
          <div className="grid grid-cols-2 gap-4">
            <div className="w-32 h-32 rounded-full mix-blend-multiply bg-cyan-400/80 -mr-10"></div>
            <div className="w-32 h-32 rounded-full mix-blend-multiply bg-fuchsia-500/80 -ml-10"></div>
            <div className="w-32 h-32 rounded-full mix-blend-multiply bg-yellow-400/80 col-span-2 mx-auto -mt-10"></div>
          </div>
        </div>
      </section>

      {/* Section 2 */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold text-slate-800 mb-6 text-center">จิตวิทยาของสี (Color Psychology)</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <ColorCard color="bg-red-500" name="สีแดง (Red)" desc="พลังงาน ความตื่นเต้น กระตุ้นความอยากอาหาร นิยมในบรรจุภัณฑ์อาหารฟาสต์ฟู้ด ขนม" text="text-white" />
          <ColorCard color="bg-blue-600" name="สีน้ำเงิน (Blue)" desc="ความน่าเชื่อถือ ความปลอดภัย ความเย็นสดชื่น นิยมในน้ำดื่ม เทคโนโลยี การเงิน" text="text-white" />
          <ColorCard color="bg-green-500" name="สีเขียว (Green)" desc="ธรรมชาติ ออร์แกนิก สุขภาพ ความผ่อนคลาย นิยมในผลิตภัณฑ์รักษ์โลก อาหารสุขภาพ" text="text-white" />
          <ColorCard color="bg-yellow-400" name="สีเหลือง (Yellow)" desc="ความร่าเริง ความคิดสร้างสรรค์ สดใส วัยรุ่น ดึงดูดสายตาได้ดีเยี่ยม" text="text-black" />
          <ColorCard color="bg-purple-600" name="สีม่วง (Purple)" desc="ความหรูหรา ลึกลับ จินตนาการ นิยมในเครื่องสำอางระดับสูง หรือผลิตภัณฑ์แปลกใหม่" text="text-white" />
          <ColorCard color="bg-orange-500" name="สีส้ม (Orange)" desc="ความสนุกสนาน เป็นมิตร เข้าถึงง่าย พลังงาน นิยมในเครื่องดื่มชูกำลัง ขนมเด็ก" text="text-white" />
          <ColorCard color="bg-black" name="สีดำ (Black)" desc="พรีเมียม คลาสสิก หรูหรา ทรงพลัง นิยมในสินค้าสำหรับผู้ชาย เครื่องสำอาง หรือสินค้า Luxury" text="text-white" />
          <ColorCard color="bg-white border-2 border-slate-200" name="สีขาว (White)" desc="ความสะอาด บริสุทธิ์ เรียบง่าย (Minimal) นิยมในผลิตภัณฑ์ทางการแพทย์ สกินแคร์" text="text-slate-800" />
        </div>
      </section>

      <div className="flex justify-center mt-12 pt-8 border-t border-slate-200">
        <button 
          onClick={onNext}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-full text-lg font-bold transition-all shadow-lg hover:shadow-xl hover:-translate-y-1"
        >
          ไปที่ Workshop <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

const ColorCard = ({ color, name, desc, text }) => (
  <div className={`${color} p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between h-48`}>
    <h3 className={`font-bold text-lg ${text}`}>{name}</h3>
    <p className={`text-sm mt-2 opacity-90 ${text} leading-relaxed`}>{desc}</p>
  </div>
);

const WorkshopPage = ({ onNext }) => {
  const [baseColor, setBaseColor] = useState('#4f46e5'); // Indigo-600 default
  const [rotX, setRotX] = useState(-15);
  const [rotY, setRotY] = useState(30);
  const [productName, setProductName] = useState('PACKCOLOR');
  const [textColor, setTextColor] = useState('#ffffff');

  // Helper to darken color slightly for 3D effect depth
  const adjustColor = (color, amount) => {
    return '#' + color.replace(/^#/, '').replace(/../g, color => ('0'+Math.min(255, Math.max(0, parseInt(color, 16) + amount)).toString(16)).substr(-2));
  }

  const topColor = adjustColor(baseColor, 20);
  const sideColor = adjustColor(baseColor, -20);
  
  return (
    <div className="max-w-5xl mx-auto animate-fade-in">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">Workshop: กล่องมหัศจรรย์ 3D</h1>
        <p className="text-slate-500">ทดลองเปลี่ยนสี ใส่ชื่อแบรนด์สินค้า และหมุนดูแพ็กเกจจิ้งของคุณในทุกมุม</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 items-stretch">
        {/* 3D Canvas */}
        <div className="flex-1 bg-white rounded-3xl shadow-inner border border-slate-200 flex items-center justify-center p-12 overflow-hidden min-h-[500px]">
          <div style={{ perspective: '1200px' }} className="w-full h-full flex items-center justify-center">
            <div 
              className="relative w-[160px] h-[240px]"
              style={{ 
                transformStyle: 'preserve-3d', 
                transform: `rotateX(${rotX}deg) rotateY(${rotY}deg)`,
                transition: 'transform 0.1s ease-out'
              }}
            >
              {/* Front Face */}
              <div className="absolute inset-0 border border-black/10 flex flex-col items-center justify-center p-4 shadow-inner" 
                   style={{ transform: 'translateZ(40px)', backgroundColor: baseColor }}>
                <div className="border border-dashed w-full h-full flex flex-col items-center justify-center p-2 text-center" style={{ borderColor: textColor }}>
                  <span className="text-xs tracking-widest opacity-80 mb-2 font-semibold" style={{ color: textColor }}>BRAND</span>
                  <h2 className="font-black text-2xl leading-tight break-words w-full" style={{ color: textColor }}>
                    {productName || 'PRODUCT'}
                  </h2>
                  <div className="mt-4 w-8 h-1" style={{ backgroundColor: textColor }}></div>
                  <span className="text-[10px] mt-auto opacity-70" style={{ color: textColor }}>NET WT. 100G</span>
                </div>
              </div>
              {/* Back Face */}
              <div className="absolute inset-0 border border-black/10 flex flex-col items-center justify-center p-4" 
                   style={{ transform: 'rotateY(180deg) translateZ(40px)', backgroundColor: baseColor }}>
                   <div className="w-full h-full border border-black/5 p-2 flex flex-col">
                     <div className="w-1/2 h-2 bg-black/10 mb-2"></div>
                     <div className="w-full h-1 bg-black/10 mb-1"></div>
                     <div className="w-full h-1 bg-black/10 mb-1"></div>
                     <div className="w-3/4 h-1 bg-black/10 mb-4"></div>
                   </div>
              </div>
              {/* Right Face */}
              <div className="absolute w-[80px] h-[240px] left-[40px] border border-black/10 flex flex-col items-center justify-end pb-8" 
                   style={{ transform: 'rotateY(90deg) translateZ(80px)', backgroundColor: sideColor }}>
                   {/* Barcode Mockup */}
                   <div className="w-12 h-16 bg-white flex flex-col justify-between p-1 opacity-80 shadow-sm">
                     <div className="w-full h-[2px] bg-black"></div>
                     <div className="w-full h-[4px] bg-black"></div>
                     <div className="w-full h-[1px] bg-black"></div>
                     <div className="w-full h-[3px] bg-black"></div>
                     <div className="w-full h-[2px] bg-black"></div>
                     <div className="w-full h-[1px] bg-black"></div>
                   </div>
              </div>
              {/* Left Face */}
              <div className="absolute w-[80px] h-[240px] left-[40px] border border-black/10 flex flex-col items-center py-6" 
                   style={{ transform: 'rotateY(-90deg) translateZ(80px)', backgroundColor: sideColor }}>
                   <div className="w-8 h-8 rounded-full bg-black/10 mb-2"></div>
                   <div className="w-10 h-1 bg-black/10 mb-1"></div>
                   <div className="w-6 h-1 bg-black/10"></div>
              </div>
              {/* Top Face */}
              <div className="absolute w-[160px] h-[80px] top-[80px] border border-black/10 flex items-center justify-center" 
                   style={{ transform: 'rotateX(90deg) translateZ(120px)', backgroundColor: topColor }}>
                   <div className="w-20 h-[2px] bg-black/10 rounded-full"></div>
              </div>
              {/* Bottom Face */}
              <div className="absolute w-[160px] h-[80px] top-[80px] border border-black/10" 
                   style={{ transform: 'rotateX(-90deg) translateZ(120px)', backgroundColor: sideColor }}></div>
            </div>
          </div>
        </div>

        {/* Controls */}
        <div className="lg:w-1/3 bg-white p-8 rounded-3xl shadow-sm border border-slate-100 flex flex-col gap-6">
          
          {/* Text Settings */}
          <div className="bg-slate-50 p-4 rounded-xl border border-slate-100">
            <h3 className="font-bold text-lg mb-3 flex items-center gap-2 text-slate-800">
              <Type className="w-5 h-5 text-indigo-500" /> ข้อความบนกล่อง
            </h3>
            <div className="space-y-3">
              <input 
                type="text" 
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                maxLength={15}
                className="w-full border border-slate-300 rounded-lg p-2.5 focus:ring-2 focus:ring-indigo-500 outline-none text-sm font-medium"
                placeholder="ชื่อสินค้าของคุณ..."
              />
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg overflow-hidden border border-slate-300 shadow-sm relative shrink-0">
                  <input 
                    type="color" 
                    value={textColor}
                    onChange={(e) => setTextColor(e.target.value)}
                    className="absolute -inset-2 w-16 h-16 cursor-pointer"
                  />
                </div>
                <span className="text-sm font-medium text-slate-600">สีของข้อความ (Text Color)</span>
              </div>
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Color Settings */}
          <div>
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2 text-slate-800">
              <PenTool className="w-5 h-5 text-indigo-500" /> เลือกสีบรรจุภัณฑ์
            </h3>
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg overflow-hidden border border-slate-300 shadow-sm relative shrink-0">
                <input 
                  type="color" 
                  value={baseColor}
                  onChange={(e) => setBaseColor(e.target.value)}
                  className="absolute -inset-2 w-16 h-16 cursor-pointer"
                />
              </div>
              <span className="font-mono text-slate-500 uppercase">{baseColor}</span>
            </div>
            
            <div className="mt-4 flex flex-wrap gap-2">
              <ColorPreset color="#ef4444" set={setBaseColor} />
              <ColorPreset color="#f97316" set={setBaseColor} />
              <ColorPreset color="#eab308" set={setBaseColor} />
              <ColorPreset color="#22c55e" set={setBaseColor} />
              <ColorPreset color="#3b82f6" set={setBaseColor} />
              <ColorPreset color="#a855f7" set={setBaseColor} />
              <ColorPreset color="#1e293b" set={setBaseColor} />
              <ColorPreset color="#ffffff" set={setBaseColor} />
            </div>
          </div>

          <hr className="border-slate-100" />

          {/* Rotation Settings */}
          <div>
            <h3 className="font-bold text-lg mb-4 flex items-center gap-2 text-slate-800">
              <RotateCcw className="w-5 h-5 text-indigo-500" /> หมุนดูกล่อง
            </h3>
            <div className="space-y-4">
              <div>
                <label className="text-sm text-slate-500 flex justify-between font-medium">
                  <span>แกน Y (ซ้าย-ขวา)</span>
                  <span>{rotY}°</span>
                </label>
                <input 
                  type="range" min="-180" max="180" value={rotY} 
                  onChange={(e) => setRotY(e.target.value)}
                  className="w-full accent-indigo-600"
                />
              </div>
              <div>
                <label className="text-sm text-slate-500 flex justify-between font-medium">
                  <span>แกน X (บน-ล่าง)</span>
                  <span>{rotX}°</span>
                </label>
                <input 
                  type="range" min="-90" max="90" value={rotX} 
                  onChange={(e) => setRotX(e.target.value)}
                  className="w-full accent-indigo-600"
                />
              </div>
            </div>
          </div>

          <button 
            onClick={() => { setRotX(-15); setRotY(30); }}
            className="mt-auto px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-sm font-semibold transition-colors"
          >
            คืนค่ามุมมองเริ่มต้น
          </button>
        </div>
      </div>

      <div className="flex justify-center mt-12">
        <button 
          onClick={onNext}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-8 py-4 rounded-full text-lg font-bold transition-all shadow-lg hover:shadow-xl hover:-translate-y-1"
        >
          ทำแบบทดสอบหลังเรียน <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

const ColorPreset = ({ color, set }) => (
  <button 
    onClick={() => set(color)}
    className="w-8 h-8 rounded-full border border-slate-200 shadow-sm hover:scale-110 transition-transform"
    style={{ backgroundColor: color }}
    title={color}
  />
);

const AuthPage = ({ onLogin }) => {
  const [name, setName] = useState('');
  const [studentId, setStudentId] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim() && studentId.trim()) {
      onLogin(name.trim(), studentId.trim());
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 md:p-12 rounded-3xl shadow-xl w-full max-w-md animate-fade-in border border-slate-100">
        <div className="text-center mb-8">
          <div className="w-20 h-20 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-6 shadow-inner">
            <PenTool size={40} />
          </div>
          <h1 className="text-2xl font-bold text-slate-900 mb-2">ลงทะเบียนเข้าเรียน</h1>
          <p className="text-slate-500 text-sm">วิชาการออกแบบกราฟิกบรรจุภัณฑ์<br/>วิทยาลัยเทคโนโลยีเมืองชลพณิชยการ MCC</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">รหัสนักศึกษา</label>
            <input 
              type="text" 
              required
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              className="w-full border border-slate-300 rounded-xl p-3.5 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all" 
              placeholder="กรอกรหัสนักศึกษาของคุณ"
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">ชื่อ-นามสกุล</label>
            <div className="relative">
              <User className="absolute left-3.5 top-3.5 text-slate-400 w-5 h-5" />
              <input 
                type="text" 
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border border-slate-300 rounded-xl p-3.5 pl-11 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all" 
                placeholder="กรอกชื่อและนามสกุล"
              />
            </div>
          </div>
          <button 
            type="submit"
            className="w-full bg-indigo-600 hover:bg-indigo-700 text-white py-4 rounded-xl font-bold transition-all shadow-md hover:shadow-lg mt-4 flex justify-center items-center gap-2"
          >
            เข้าสู่บทเรียน <ChevronRight size={20} />
          </button>
        </form>
      </div>
    </div>
  );
};

const SubmissionRoom = ({ user, profile }) => {
  const [submissions, setSubmissions] = useState([]);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [previewUrl, setPreviewUrl] = useState('');
  const [base64Image, setBase64Image] = useState('');
  const [desc, setDesc] = useState('');
  const [isUploading, setIsUploading] = useState(false);

  useEffect(() => {
    if (!user) return;
    
    // Listen to real-time updates from Firestore public data
    const subRef = collection(db, 'artifacts', appId, 'public', 'data', 'submissions');
    const unsubscribe = onSnapshot(subRef, (snapshot) => {
      const data = snapshot.docs.map(doc => ({
        docId: doc.id,
        ...doc.data()
      }));
      // Sort by newest first
      data.sort((a, b) => b.timestamp - a.timestamp);
      setSubmissions(data);
    }, (error) => {
      console.error("Error fetching gallery:", error);
    });

    return () => unsubscribe();
  }, [user]);

  // Compress image to Base64 to stay under Firestore 1MB limit
  const compressImage = (file) => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const MAX_WIDTH = 600; // Optimize for web viewing
          let width = img.width;
          let height = img.height;
          
          if (width > MAX_WIDTH) {
            height = Math.round((height * MAX_WIDTH) / width);
            width = MAX_WIDTH;
          }
          
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL('image/jpeg', 0.6)); // 60% quality JPEG
        };
        img.src = e.target.result;
      };
      reader.readAsDataURL(file);
    });
  };

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
      const compressedBase64 = await compressImage(file);
      setBase64Image(compressedBase64);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!base64Image || !profile?.name) return;
    setIsUploading(true);

    try {
      const subRef = collection(db, 'artifacts', appId, 'public', 'data', 'submissions');
      await addDoc(subRef, {
        author: profile.name,
        studentId: profile.studentId,
        image: base64Image,
        description: desc,
        likes: 0,
        comments: [],
        timestamp: Date.now()
      });

      setShowUploadModal(false);
      setPreviewUrl('');
      setBase64Image('');
      setDesc('');
    } catch (error) {
      console.error("Error uploading:", error);
    } finally {
      setIsUploading(false);
    }
  };

  const handleLike = async (docId) => {
    try {
      const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'submissions', docId);
      await updateDoc(docRef, { likes: increment(1) });
    } catch (error) {
      console.error("Error liking:", error);
    }
  };

  const handleComment = async (docId, text) => {
    if (!text.trim()) return;
    try {
      const docRef = doc(db, 'artifacts', appId, 'public', 'data', 'submissions', docId);
      await updateDoc(docRef, { 
        comments: arrayUnion({ 
          id: Date.now(), 
          text, 
          author: profile.name 
        }) 
      });
    } catch (error) {
      console.error("Error commenting:", error);
    }
  };

  return (
    <div className="max-w-6xl mx-auto animate-fade-in">
      <div className="flex flex-col md:flex-row justify-between items-center mb-10 gap-4">
        <div>
          <h1 className="text-3xl font-bold text-slate-900 mb-2 flex items-center gap-3">
            <ImageIcon className="text-indigo-600" /> ห้องส่งงาน (Gallery)
          </h1>
          <p className="text-slate-500">อัปโหลดผลงานของคุณ และแลกเปลี่ยนความคิดเห็นกับเพื่อนๆ</p>
        </div>
        <button 
          onClick={() => setShowUploadModal(true)}
          className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-md"
        >
          <Upload size={20} /> อัปโหลดผลงาน
        </button>
      </div>

      {submissions.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-3xl border border-slate-100 shadow-sm">
          <ImageIcon className="w-16 h-16 text-slate-300 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-600">ยังไม่มีผลงานในห้องส่งงาน</h3>
          <p className="text-slate-400 mt-2">เป็นคนแรกที่ส่งผลงานสิ!</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {submissions.map(sub => (
            <SubmissionCard 
              key={sub.docId} 
              data={sub} 
              onLike={() => handleLike(sub.docId)} 
              onComment={(txt) => handleComment(sub.docId, txt)}
            />
          ))}
        </div>
      )}

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl animate-fade-in relative">
            <button 
              onClick={() => setShowUploadModal(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600"
              disabled={isUploading}
            >
              ✕
            </button>
            <h2 className="text-2xl font-bold mb-6 text-slate-800">อัปโหลดผลงาน</h2>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">ชื่อผู้ส่งงาน</label>
                <input 
                  type="text" disabled
                  value={profile?.name || ''}
                  className="w-full border border-slate-200 bg-slate-50 rounded-lg p-3 outline-none text-slate-500 font-medium" 
                />
              </div>
              
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">รูปภาพผลงาน</label>
                <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center hover:bg-slate-50 transition-colors relative">
                  {previewUrl ? (
                    <img src={previewUrl} alt="Preview" className="max-h-48 mx-auto rounded shadow-sm" />
                  ) : (
                    <div className="text-slate-500 flex flex-col items-center">
                      <ImageIcon className="w-10 h-10 text-slate-400 mb-2" />
                      <span>คลิกเพื่อเลือกไฟล์รูปภาพ (JPG/PNG)</span>
                    </div>
                  )}
                  <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleFileChange} 
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                    required={!previewUrl}
                    disabled={isUploading}
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">คำอธิบาย/แนวคิด</label>
                <textarea 
                  value={desc} onChange={e => setDesc(e.target.value)}
                  disabled={isUploading}
                  className="w-full border border-slate-300 rounded-lg p-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none h-24 resize-none" 
                  placeholder="เล่าแนวคิดการใช้สีของคุณ..."
                ></textarea>
              </div>

              <button 
                type="submit"
                disabled={isUploading || !base64Image}
                className="w-full bg-indigo-600 disabled:bg-indigo-400 hover:bg-indigo-700 text-white py-3 rounded-xl font-bold transition-colors shadow-md mt-4 flex justify-center items-center gap-2"
              >
                {isUploading ? <Loader2 className="animate-spin" /> : <Upload size={20} />}
                {isUploading ? 'กำลังอัปโหลดลงระบบ...' : 'โพสต์ผลงาน'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

const SubmissionCard = ({ data, onLike, onComment }) => {
  const [commentText, setCommentText] = useState('');
  const [showComments, setShowComments] = useState(false);

  const submitComment = (e) => {
    e.preventDefault();
    onComment(commentText);
    setCommentText('');
  };

  return (
    <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-slate-100 flex flex-col">
      <div className="h-64 overflow-hidden bg-slate-100 flex items-center justify-center group relative">
        <img 
          src={data.image} 
          alt={data.description} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {/* Heart overlay effect on image */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
          <Heart className="w-16 h-16 text-white/80" />
        </div>
      </div>
      
      <div className="p-5 flex flex-col flex-grow">
        <div className="flex justify-between items-start mb-3">
          <div className="font-bold text-slate-800 text-lg">{data.author}</div>
          <button 
            onClick={onLike}
            className="flex items-center gap-1.5 text-rose-500 bg-rose-50 px-3 py-1.5 rounded-full hover:bg-rose-100 transition-colors"
          >
            <Heart size={18} className="fill-current" /> <span className="font-medium">{data.likes || 0}</span>
          </button>
        </div>
        
        <p className="text-slate-600 text-sm mb-4 line-clamp-3">{data.description}</p>
        
        <div className="mt-auto">
          <button 
            onClick={() => setShowComments(!showComments)}
            className="text-slate-500 text-sm font-medium flex items-center gap-1.5 hover:text-indigo-600 transition-colors"
          >
            <MessageSquare size={16} /> {data.comments?.length || 0} ความคิดเห็น
          </button>
        </div>
      </div>

      {/* Comments Section */}
      {showComments && (
        <div className="bg-slate-50 p-5 border-t border-slate-100 animate-fade-in">
          <div className="space-y-3 mb-4 max-h-40 overflow-y-auto">
            {!data.comments || data.comments.length === 0 ? (
              <p className="text-sm text-center text-slate-400 py-2">ยังไม่มีความคิดเห็น</p>
            ) : (
              data.comments.map(c => (
                <div key={c.id} className="bg-white p-3 rounded-lg border border-slate-100 text-sm">
                  <span className="font-bold text-slate-700 mr-2">{c.author}:</span>
                  <span className="text-slate-600">{c.text}</span>
                </div>
              ))
            )}
          </div>
          <form onSubmit={submitComment} className="flex gap-2">
            <input 
              type="text" 
              value={commentText}
              onChange={e => setCommentText(e.target.value)}
              placeholder="แสดงความคิดเห็น..."
              className="flex-1 border border-slate-300 rounded-lg px-3 py-2 text-sm outline-none focus:border-indigo-500"
            />
            <button type="submit" disabled={!commentText.trim()} className="bg-indigo-600 text-white px-4 py-2 rounded-lg text-sm font-medium disabled:bg-slate-300">
              ส่ง
            </button>
          </form>
        </div>
      )}git push -u origin main
    </div>
  );
};
