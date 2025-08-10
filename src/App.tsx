import React, { useEffect, useMemo, useState, useRef } from "react";
import jsPDF from "jspdf";
import html2canvas from "html2canvas";

type Question = {
  id: number;
  topic: string;
  textHi: string;
  textEn: string;
  options: { hi: string; en: string }[];
  correctIndex: number;
};

const MARKS_PER_Q = 1;
const NEGATIVE_MARKING = -1;
const DEFAULT_DURATION_MIN = 120;

function mcq(
  id: number,
  topic: string,
  textHi: string,
  textEn: string,
  opts: [string, string, string, string],
  optsEn: [string, string, string, string],
  correctIndex: number
): Question {
  return {
    id,
    topic,
    textHi,
    textEn,
    options: [0,1,2,3].map((i) => ({ hi: opts[i], en: optsEn[i] })),
    correctIndex,
  };
}

function cycle<T>(arr: T[], n: number): T[] {
  const out: T[] = [];
  for (let i = 0; i < n; i++) out.push(arr[i % arr.length]);
  return out;
}

function generateModelPaper120(): Question[] {
  let id = 1;
  const Q: Question[] = [];
  const buckets: { name: string; count: number; bank: (() => Question)[] }[] = [];

  { // Fundamentals (10)
    const topic = "Fundamentals of Computer";
    const bank: (() => Question)[] = [
      () => mcq(id++, topic, "CPU का पूरा नाम क्या है?", "What is the full form of CPU?",
        ["सेंट्रल प्रोसेसिंग यूनिट","कंप्यूटर प्रोसेसिंग यूनिट","सेंट्रल प्रोग्राम यूनिट","कंट्रोल प्रोसेसिंग यूनिट"],
        ["Central Processing Unit","Computer Processing Unit","Central Program Unit","Control Processing Unit"], 0),
      () => mcq(id++, topic, "इनमें से इनपुट डिवाइस कौन-सा है?", "Which of the following is an input device?",
        ["मॉनिटर","कीबोर्ड","प्रिंटर","स्पीकर"],
        ["Monitor","Keyboard","Printer","Speaker"], 1),
      () => mcq(id++, topic, "डेटा का कौन-सा प्रकार डिजिटल नहीं है?", "Which type of data is NOT digital?",
        ["एनालॉग","बाइनरी","हेक्साडेसीमल","डेसिमल"],
        ["Analog","Binary","Hexadecimal","Decimal"], 0),
      () => mcq(id++, topic, "स्कैनर का उपयोग किसके लिए होता है?", "Scanner is used for what?",
        ["कागज़ी चित्र/पाठ को डिजिटल बनाना","ध्वनि चलाना","वीडियो दिखाना","आउटपुट प्रिंट करना"],
        ["Digitizing paper image/text","Playing sound","Showing video","Printing output"], 0),
      () => mcq(id++, topic, "फ़ाइल का सही वर्णन क्या है?", "What describes a file correctly?",
        ["संबंधित डेटा का संग्रहीत संग्रह","रैम का एक प्रकार","सीपीयू का भाग","नेटवर्क का प्रकार"],
        ["Stored collection of related data","A type of RAM","Part of CPU","Type of network"], 0),
    ];
    buckets.push({ name: topic, count: 10, bank });
  }

  { // Programming Fundamentals (10)
    const topic = "Programming Fundamentals";
    const bank: (() => Question)[] = [
      () => mcq(id++, topic, "C भाषा में आउटपुट के लिए कौन-सा फंक्शन प्रयोग होता है?", "Which function prints output in C?",
        ["print()","printf()","echo()","display()"], ["print()","printf()","echo()","display()"], 1),
      () => mcq(id++, topic, "OOPs का कौन-सा सिद्धांत 'वस्तु' के भीतर डेटा छिपाने को दर्शाता है?", "Which OOPs principle hides data inside an object?",
        ["इनहेरिटेंस","एन्कैप्सुलेशन","पॉलीमॉर्फिज़्म","एब्स्ट्रैक्शन"], ["Inheritance","Encapsulation","Polymorphism","Abstraction"], 1),
      () => mcq(id++, topic, "IDE का मुख्य लाभ क्या है?", "What is a key advantage of an IDE?",
        ["कोड संपादन, बिल्ड और डिबग एक जगह","हार्डवेयर तेज","नेटवर्क तेज","बिजली बचत"],
        ["Code edit/build/debug in one place","Faster hardware","Faster network","Power saving"], 0),
      () => mcq(id++, topic, "Python किस प्रकार की भाषा है?", "Python is what type of language?",
        ["लो-लेवल","हाई-लेवल","मशीन","एसेम्बली"], ["Low-level","High-level","Machine","Assembly"], 1),
      () => mcq(id++, topic, "AI/ML में 'मॉडल ट्रेनिंग' का अर्थ क्या है?", "In AI/ML, what does 'model training' mean?",
        ["डेटा से पैटर्न सीखना","हार्डवेयर इंस्टॉल करना","नेटवर्क बनाना","UI डिजाइन"],
        ["Learning patterns from data","Installing hardware","Building network","UI design"], 0),
    ];
    buckets.push({ name: topic, count: 10, bank });
  }

  { // Data Processing (5)
    const topic = "Data Processing (Word/Excel/PPT/Access)";
    const bank: (() => Question)[] = [
      () => mcq(id++, topic, "MS Word में बोल्ड का शॉर्टकट क्या है?", "What is the shortcut for Bold in MS Word?",
        ["Ctrl+B","Ctrl+I","Ctrl+U","Ctrl+K"], ["Ctrl+B","Ctrl+I","Ctrl+U","Ctrl+K"], 0),
      () => mcq(id++, topic, "Excel में SUM फ़ंक्शन क्या करता है?", "What does Excel's SUM function do?",
        ["जोड़","घटाव","गुणा","भाग"], ["Addition","Subtraction","Multiplication","Division"], 0),
      () => mcq(id++, topic, "PowerPoint में स्लाइड शो शुरू करने का शॉर्टकट?", "Shortcut to start Slide Show in PowerPoint?",
        ["F5","F1","F2","F7"], ["F5","F1","F2","F7"], 0),
      () => mcq(id++, topic, "MS Access किसका उदाहरण है?", "MS Access is an example of what?",
        ["DBMS","स्प्रेडशीट","प्रेजेंटेशन","ड्राइवर"], ["DBMS","Spreadsheet","Presentation","Driver"], 0),
      () => mcq(id++, topic, "Excel में सेल को एडिट करने का शॉर्टकट?", "Shortcut to edit a cell in Excel?",
        ["F2","F4","F9","F12"], ["F2","F4","F9","F12"], 0),
    ];
    buckets.push({ name: topic, count: 5, bank });
  }

  { // DSA (10)
    const topic = "Data Structures & Algorithms";
    const bank: (() => Question)[] = [
      () => mcq(id++, topic, "स्टैक (Stack) किस सिद्धांत पर चलता है?", "Stack works on which principle?",
        ["FIFO","LIFO","LILO","FILO"], ["FIFO","LIFO","LILO","FILO"], 1),
      () => mcq(id++, topic, "Queue में इनसर्शन कहाँ होता है?", "Where does insertion happen in a queue?",
        ["Front","Rear","Middle","Anywhere"], ["Front","Rear","Middle","Anywhere"], 1),
      () => mcq(id++, topic, "Binary Search किस पर काम करता है?", "Binary search works on which arrays?",
        ["अनसॉर्टेड","सॉर्टेड","रैंडम","रिवर्स"], ["Unsorted","Sorted","Random","Reverse"], 1),
      () => mcq(id++, topic, "BST में बाएँ नोड का मान?", "In BST, left node value is?",
        ["बड़ा","छोटा","बराबर","कुछ नहीं"], ["Greater","Smaller","Equal","None"], 1),
      () => mcq(id++, topic, "Array और Linked List में मुख्य अंतर?", "Main difference between Array and Linked List?",
        ["लगातार मेमोरी बनाम नोड्स","दोनों समान","दोनों डायनेमिक","दोनों फिक्स्ड"],
        ["Contiguous vs Nodes","Both same","Both dynamic","Both fixed"], 0),
    ];
    buckets.push({ name: topic, count: 10, bank });
  }

  { // Networking (10)
    const topic = "Communication & Network Concepts";
    const bank: (() => Question)[] = [
      () => mcq(id++, topic, "LAN का सही उदाहरण क्या है?", "Which is a correct example of LAN?",
        ["इंटरनेट","घर/ऑफिस नेटवर्क","सैटेलाइट नेटवर्क","सेलुलर नेटवर्क"],
        ["Internet","Home/Office Network","Satellite Network","Cellular Network"], 1),
      () => mcq(id++, topic, "OSI मॉडल में कितनी लेयर होती हैं?", "How many layers are in OSI model?",
        ["5","6","7","8"], ["5","6","7","8"], 2),
      () => mcq(id++, topic, "फ़ायरवॉल का उपयोग क्यों किया जाता है?", "Why is a firewall used?",
        ["नेटवर्क सुरक्षा","प्रिंटिंग","वीडियो प्ले","माउस नियंत्रण"],
        ["Network security","Printing","Video play","Mouse control"], 0),
      () => mcq(id++, topic, "डेटा बैकअप का उद्देश्य?", "Purpose of data backup?",
        ["रिकवरी/सुरक्षा","गति बढ़ाना","पावर सेव","नेटवर्क शेयरिंग"],
        ["Recovery/Safety","Speed up","Power save","Network sharing"], 0),
      () => mcq(id++, topic, "एथिकल हैकिंग का उद्देश्य?", "Goal of ethical hacking?",
        ["सुरक्षा सुधारना","गैरकानूनी घुसपैठ","हार्डवेयर बेचना","डेटा छुपाना"],
        ["Improve security","Illegal intrusion","Sell hardware","Hide data"], 0),
    ];
    buckets.push({ name: topic, count: 10, bank });
  }

  { // CO & OS (10)
    const topic = "Computer Organization & Operating System";
    const bank: (() => Question)[] = [
      () => mcq(id++, topic, "ALU का कार्य क्या है?", "What is the function of ALU?",
        ["गणितीय/तार्किक संचालन","डेटा स्टोरेज","नेटवर्किंग","इनपुट"],
        ["Arithmetic/Logical operations","Data storage","Networking","Input"], 0),
      () => mcq(id++, topic, "कौन-सी मेमोरी वोलाटाइल है?", "Which memory is volatile?",
        ["RAM","ROM","SSD","HDD"], ["RAM","ROM","SSD","HDD"], 0),
      () => mcq(id++, topic, "OS में प्रोसेस शेड्यूलिंग का उद्देश्य?", "Purpose of process scheduling in OS?",
        ["CPU समय बांटना","RAM बढ़ाना","पावर सेव","इंटरनेट देना"],
        ["Distribute CPU time","Increase RAM","Power save","Provide internet"], 0),
      () => mcq(id++, topic, "फ़ाइल सिस्टम किसके लिए होता है?", "File system is used for?",
        ["डेटा संगठन/पहुंच","CPU गति","नेटवर्क रूटिंग","इनपुट प्रोसेसिंग"],
        ["Data organization/access","CPU speed","Network routing","Input processing"], 0),
      () => mcq(id++, topic, "इंटरप्ट (Interrupt) किसके लिए?", "Interrupt is for what?",
        ["CPU का ध्यान खींचना","फाइल सेव करना","वायरस हटाना","मॉनिटर चालू करना"],
        ["Draw CPU attention","Save file","Remove virus","Turn on monitor"], 0),
    ];
    buckets.push({ name: topic, count: 10, bank });
  }

  { // DBMS (10)
    const topic = "Database Management Systems";
    const bank: (() => Question)[] = [
      () => mcq(id++, topic, "RDBMS में पंक्ति को क्या कहते हैं?", "In RDBMS, a row is called what?",
        ["ट्यूपल","एट्रिब्यूट","स्कीमा","डोमेन"], ["Tuple","Attribute","Schema","Domain"], 0),
      () => mcq(id++, topic, "कौन-सा SQL कमांड डेटा चुनने के लिए?", "Which SQL command selects data?",
        ["SELECT","INSERT","UPDATE","DELETE"], ["SELECT","INSERT","UPDATE","DELETE"], 0),
      () => mcq(id++, topic, "Normalization का उद्देश्य?", "Purpose of normalization?",
        ["अतिरेक कम करना","गति बढ़ाना","UI बदलना","नेटवर्क जोड़ना"],
        ["Reduce redundancy","Increase speed","Change UI","Add network"], 0),
      () => mcq(id++, topic, "NoSQL किसके लिए प्रसिद्ध है?", "NoSQL is known for what?",
        ["स्केलेबिलिटी","केवल टेबल","केवल जॉइन","केवल ट्रांज़ैक्शन"],
        ["Scalability","Only tables","Only joins","Only transactions"], 0),
      () => mcq(id++, topic, "प्राइमरी की की विशेषता?", "Property of a primary key?",
        ["यूनिक और नल नहीं","डुप्लिकेट","हमेशा नल","रैंडम"],
        ["Unique & Not Null","Duplicate","Always Null","Random"], 0),
    ];
    buckets.push({ name: topic, count: 10, bank });
  }

  { // System Analysis (5)
    const topic = "System Analysis & Design";
    const bank: (() => Question)[] = [
      () => mcq(id++, topic, "SRS किसका संक्षेप है?", "SRS stands for what?",
        ["Software Requirements Specification","System Runtime Setup","Structured Resource Schema","Software Release Summary"],
        ["Software Requirements Specification","System Runtime Setup","Structured Resource Schema","Software Release Summary"], 0),
      () => mcq(id++, topic, "UML का उपयोग किसके लिए?", "UML is used for what?",
        ["मॉडलिंग","टेस्टिंग","डिप्लॉयमेंट","इंस्टॉलेशन"],
        ["Modeling","Testing","Deployment","Installation"], 0),
      () => mcq(id++, topic, "फीज़िबिलिटी स्टडी किस चरण में?", "Feasibility study occurs in which phase?",
        ["आरंभिक विश्लेषण","डिजाइन","इम्प्लीमेंटेशन","मेंटेनेंस"],
        ["Initial analysis","Design","Implementation","Maintenance"], 0),
      () => mcq(id++, topic, "ब्लैक-बॉक्स टेस्टिंग किस पर केंद्रित है?", "Black-box testing focuses on?",
        ["इनपुट/आउटपुट व्यवहार","कोड संरचना","मेमोरी मैप","हार्डवेयर"],
        ["Input/Output behavior","Code structure","Memory map","Hardware"], 0),
      () => mcq(id++, topic, "मेंटेनेंस का प्रकार नहीं है?", "Not a type of maintenance?",
        ["परफेक्टिव","एडेप्टिव","करेक्टिव","डिक्लेरेटिव"],
        ["Perfective","Adaptive","Corrective","Declarative"], 3),
    ];
    buckets.push({ name: topic, count: 5, bank });
  }

  { // IoT/Web (10)
    const topic = "IoT, Internet & Web Technologies";
    const bank: (() => Question)[] = [
      () => mcq(id++, topic, "HTTP किस लेयर पर काम करता है?", "HTTP works on which layer?",
        ["एप्लिकेशन","ट्रांसपोर्ट","नेटवर्क","डेटा-लिंक"],
        ["Application","Transport","Network","Data-Link"], 0),
      () => mcq(id++, topic, "HTML का पूरा नाम?", "Full form of HTML?",
        ["हाइपर टेक्स्ट मार्कअप लैंग्वेज","हाई टेक मशीन लैंग्वेज","होम टूल मार्कअप","टेक्स्ट होस्ट लैंग्वेज"],
        ["Hyper Text Markup Language","High Tech Machine Language","Home Tool Markup","Text Host Language"], 0),
      () => mcq(id++, topic, "IoT में सेंसर का कार्य?", "Function of sensors in IoT?",
        ["डाटा संग्रह","वीडियो प्ले","प्रिंटिंग","एन्क्रिप्शन"],
        ["Data collection","Video play","Printing","Encryption"], 0),
      () => mcq(id++, topic, "ई-कॉमर्स का उदाहरण?", "Example of e-commerce?",
        ["ऑनलाइन शॉपिंग","ऑफलाइन बैंक","मैनुअल फॉर्म","केवल टेलीफोन"],
        ["Online shopping","Offline bank","Manual forms","Telephone only"], 0),
      () => mcq(id++, topic, "सर्च इंजन का उद्देश्य?", "Purpose of search engines?",
        ["सूचना ढूँढना","डेटा एंट्री","फोटो एडिट","OS इंस्टॉल"],
        ["Find information","Data entry","Photo edit","Install OS"], 0),
    ];
    buckets.push({ name: topic, count: 10, bank });
  }

  { // Bihar GK (8)
    const topic = "Bihar GK";
    const bank: (() => Question)[] = [
      () => mcq(id++, topic, "बिहार की राजधानी क्या है?", "What is the capital of Bihar?",
        ["गया","पटना","भागलपुर","दरभंगा"], ["Gaya","Patna","Bhagalpur","Darbhanga"], 1),
      () => mcq(id++, topic, "नालंदा विश्वविद्यालय किसके लिए प्रसिद्ध है?", "Nalanda University is famous for?",
        ["प्राचीन शिक्षा","खगोलशास्त्र","समुद्री व्यापार","खेल"], ["Ancient education","Astronomy","Sea trade","Sports"], 0),
      () => mcq(id++, topic, "बिहार दिवस कब मनाया जाता है?", "Bihar Diwas is celebrated on?",
        ["22 मार्च","26 जनवरी","15 अगस्त","2 अक्टूबर"], ["22 March","26 January","15 August","2 October"], 0),
    ];
    buckets.push({ name: topic, count: 8, bank });
  }

  { // Current Affairs (6)
    const topic = "Current Affairs & Digital India";
    const bank: (() => Question)[] = [
      () => mcq(id++, topic, "डिजिटल इंडिया का उद्देश्य?", "Objective of Digital India?",
        ["डिजिटल सशक्त समाज","केवल हार्डवेयर","केवल निर्यात","केवल कर"],
        ["Digitally empowered society","Hardware only","Exports only","Taxes only"], 0),
      () => mcq(id++, topic, "आधार का उपयोग होता है?", "Aadhaar is used for?",
        ["पहचान सत्यापन","मौसम पूर्वानुमान","ग्राफिक्स","गेमिंग"],
        ["Identity verification","Weather forecast","Graphics","Gaming"], 0),
    ];
    buckets.push({ name: topic, count: 6, bank });
  }

  { // History & Constitution (6)
    const topic = "Indian History & Constitution";
    const bank: (() => Question)[] = [
      () => mcq(id++, topic, "भारतीय संविधान कब लागू हुआ?", "When did the Indian Constitution come into effect?",
        ["26 जनवरी 1950","15 अगस्त 1947","26 नवंबर 1949","2 अक्टूबर 1947"],
        ["26 Jan 1950","15 Aug 1947","26 Nov 1949","2 Oct 1947"], 0),
      () => mcq(id++, topic, "मौलिक अधिकार किस भाग में हैं?", "Fundamental Rights are in which part?",
        ["भाग III","भाग IV","भाग V","भाग VI"],
        ["Part III","Part IV","Part V","Part VI"], 0),
    ];
    buckets.push({ name: topic, count: 6, bank });
  }

  { // Reasoning (10)
    const topic = "Reasoning";
    const bank: (() => Question)[] = [
      () => mcq(id++, topic, "श्रृंखला 2, 4, 8, 16 के बाद अगली संख्या?", "Next number in 2,4,8,16 sequence?",
        ["18","24","32","36"], ["18","24","32","36"], 2),
      () => mcq(id++, topic, "RAM : Memory :: CPU : ?", "RAM : Memory :: CPU : ?",
        ["Processing","Storage","Input","Output"], ["Processing","Storage","Input","Output"], 0),
      () => mcq(id++, topic, "सिलोज़िज़्म: सभी A, B हैं; सभी B, C हैं; निष्कर्ष: सभी A, C हैं?", "Syllogism: All A are B; All B are C; Conclusion: All A are C?",
        ["सत्य","असत्य","निश्चित नहीं","उपरोक्त में से कोई नहीं"],
        ["True","False","Cannot be determined","None"], 0),
    ];
    buckets.push({ name: topic, count: 10, bank });
  }

  { // Mathematics (10)
    const topic = "Mathematics";
    const bank: (() => Question)[] = [
      () => mcq(id++, topic, "प्रतिशत: 200 का 15%?", "Percentage: 15% of 200?",
        ["20","25","30","35"], ["20","25","30","35"], 2),
      () => mcq(id++, topic, "औसत: 10, 20, 30 का औसत?", "Average of 10, 20, 30?",
        ["15","20","25","30"], ["15","20","25","30"], 1),
      () => mcq(id++, topic, "समय-दूरी: 60 किमी/घं × 2 घंटे = ?", "Time-Distance: 60 km/h × 2 h = ?",
        ["100 किमी","110 किमी","120 किमी","140 किमी"], ["100 km","110 km","120 km","140 km"], 2),
    ];
    buckets.push({ name: topic, count: 10, bank });
  }

  for (const b of buckets) {
    const items = cycle(b.bank, b.count);
    for (const fn of items) Q.push(fn());
  }
  return Q.slice(0, 120).map((q, i) => ({ ...q, id: i + 1 }));
}

export default function App() {
  const [QUESTIONS] = useState<Question[]>(() => generateModelPaper120());
  const [started, setStarted] = useState(false);
  const [durationMin, setDurationMin] = useState<number>(DEFAULT_DURATION_MIN);
  const [secondsLeft, setSecondsLeft] = useState<number>(DEFAULT_DURATION_MIN * 60);
  const [answers, setAnswers] = useState<Record<number, number | null>>({});
  const [submitted, setSubmitted] = useState(false);
  const [reviewMode, setReviewMode] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const reportRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const init: Record<number, number | null> = {};
    QUESTIONS.forEach((q) => (init[q.id] = null));
    setAnswers(init);
  }, [QUESTIONS]);

  useEffect(() => {
    if (!started || submitted) return;
    if (secondsLeft <= 0) { handleSubmit(); return; }
    const t = setTimeout(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearTimeout(t);
  }, [started, submitted, secondsLeft]);

  function formatTime(totalSeconds: number) {
    const m = Math.floor(totalSeconds / 60).toString().padStart(2, "0");
    const s = Math.floor(totalSeconds % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  }

  function selectAnswer(qid: number, optIndex: number) {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qid]: prev[qid] === optIndex ? null : optIndex }));
  }

  function computeScore() {
    let correct = 0, wrong = 0, unattempted = 0;
    for (const q of QUESTIONS) {
      const sel = answers[q.id];
      if (sel == null) unattempted++;
      else if (sel === q.correctIndex) correct++;
      else wrong++;
    }
    const marks = correct * MARKS_PER_Q + wrong * NEGATIVE_MARKING;
    const accuracy = QUESTIONS.length ? Math.round((correct / QUESTIONS.length) * 100) : 0;
    return { correct, wrong, unattempted, marks, accuracy };
  }

  const stats = useMemo(computeScore, [answers, QUESTIONS]);

  function handleSubmit() { setSubmitted(true); setReviewMode(true); }

  function handleRestart() {
    const init: Record<number, number | null> = {};
    QUESTIONS.forEach((q) => (init[q.id] = null));
    setAnswers(init);
    setStarted(false); setSubmitted(false); setReviewMode(false);
    setSecondsLeft(durationMin * 60); setCurrentIndex(0);
  }

  function resetTimer() {
    const v = Number(prompt("Enter new duration (minutes):", String(durationMin)));
    if (!isFinite(v) || v <= 0) return;
    setDurationMin(v); setSecondsLeft(v * 60);
  }

  async function downloadPDF() {
    try {
      const wasReview = reviewMode;
      if (!submitted) handleSubmit();
      if (!wasReview) setReviewMode(true);
      await new Promise((r) => setTimeout(r, 400));
      const node = reportRef.current; if (!node) throw new Error("Report area not found");
      const doc = new jsPDF("p", "mm", "a4");
      const canvas = await html2canvas(node, { scale: 2, useCORS: true });
      const imgData = canvas.toDataURL("image/png");
      // @ts-ignore
      const imgProps = doc.getImageProperties(imgData);
      const pdfWidth = doc.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;
      let heightLeft = pdfHeight; let position = 0;
      doc.addImage(imgData, "PNG", 0, position, pdfWidth, pdfHeight);
      heightLeft -= doc.internal.pageSize.getHeight();
      while (heightLeft > 0) { position = heightLeft - pdfHeight; doc.addPage(); doc.addImage(imgData, "PNG", 0, position, pdfWidth, pdfHeight); heightLeft -= doc.internal.pageSize.getHeight(); }
      doc.save("exam-report.pdf");
    } catch (e) {
      alert("PDF generation failed. Check console."); console.error(e);
    }
  }

  async function emailReport() {
    const email = prompt("Enter email to send report:"); if (!email) return;
    const payload = { email, report: { stats, answers, negative: NEGATIVE_MARKING, marksPerQ: MARKS_PER_Q, durationMin } };
    try {
      const res = await fetch("/api/send-report", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!res.ok) throw new Error("Email failed"); alert("Report sent ✔");
    } catch (e) {
      alert("Email not configured. Implement /api/send-report (see comments).\nReport still downloadable as PDF/JSON.");
    }
  }

  const current = QUESTIONS[currentIndex];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-4">
          <h1 className="text-2xl md:text-3xl font-bold">बिहार कंप्यूटर शिक्षक परीक्षा – मॉडल प्रश्न-पत्र</h1>
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white shadow text-sm">
              🕒 {formatTime(secondsLeft)}
            </span>
            {!started && (
              <button onClick={() => setStarted(true)} className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-black text-white hover:opacity-90">
                ▶ Start Exam
              </button>
            )}
            {started && !submitted && (
              <button onClick={handleSubmit} className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700">
                ⬆ Submit
              </button>
            )}
            <button onClick={resetTimer} className="inline-flex items-center gap-2 px-3 py-2 rounded-xl border bg-white hover:bg-slate-50">
              ⟳ Reset Timer
            </button>
            {submitted && (
              <button onClick={handleRestart} className="inline-flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-900 text-white hover:bg-slate-800">
                ⟳ Restart
              </button>
            )}
          </div>
        </header>

        <div className="mb-4 grid grid-cols-2 md:grid-cols-4 gap-3">
          <Card label="Total Questions" value={QUESTIONS.length} />
          <Card label="Attempted" value={Object.values(answers).filter((v) => v !== null).length} />
          <Card label="Correct (on submit)" value={submitted ? computeScore().correct : "—"} />
          <Card label="Marks (with negative)" value={submitted ? computeScore().marks : "—"} />
        </div>

        <div className="grid md:grid-cols-[1fr_320px] gap-6">
          <div className="bg-white rounded-2xl shadow p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="text-sm text-slate-500">Question {currentIndex + 1} / {QUESTIONS.length}</div>
                <h2 className="text-lg md:text-xl font-semibold mt-1">{current.textHi}</h2>
                <div className="text-slate-500 text-sm">{current.textEn}</div>
                <div className="text-xs mt-1 text-slate-500">Topic: {current.topic}</div>
              </div>
              {reviewMode && <span className="px-2 py-1 rounded-full text-xs bg-slate-100 border">Review</span>}
            </div>

            <div className="space-y-2">
              {current.options.map((opt, i) => {
                const selected = answers[current.id] === i;
                const isRight = submitted && i === current.correctIndex;
                const isWrong = submitted && selected && i !== current.correctIndex;
                return (
                  <button
                    key={i}
                    onClick={() => selectAnswer(current.id, i)}
                    className={
                      "w-full text-left px-4 py-3 rounded-xl border transition " +
                      (selected && !submitted ? "bg-indigo-50 border-indigo-300" : "bg-white hover:bg-slate-50") +
                      (isRight ? " border-emerald-400 bg-emerald-50" : "") +
                      (isWrong ? " border-rose-400 bg-rose-50" : "")
                    }
                    disabled={submitted}
                  >
                    <span className="font-semibold mr-2">{String.fromCharCode(65 + i)})</span>
                    <span className="font-medium"> {opt.hi}</span>
                    <span className="text-slate-500"> — {opt.en}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between mt-5">
              <button className="px-3 py-2 rounded-xl border bg-white hover:bg-slate-50" onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}>Previous</button>
              <div className="text-sm text-slate-500">Unattempted: {computeScore().unattempted}</div>
              <button className="px-3 py-2 rounded-xl border bg-white hover:bg-slate-50" onClick={() => setCurrentIndex((i) => Math.min(QUESTIONS.length - 1, i + 1))}>Next</button>
            </div>
          </div>

          <aside className="bg-white rounded-2xl shadow p-5 h-max sticky top-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-semibold">Question Navigator</h3>
              <span className="text-xs text-slate-500">Click to jump</span>
            </div>
            <div className="grid grid-cols-6 gap-2">
              {QUESTIONS.map((q, idx) => {
                const attempted = answers[q.id] !== null;
                const reviewWrong = submitted && answers[q.id] !== q.correctIndex;
                return (
                  <button
                    key={q.id}
                    onClick={() => setCurrentIndex(idx)}
                    className={
                      "aspect-square rounded-lg text-sm flex items-center justify-center border " +
                      (idx === currentIndex ? "border-black" : "border-slate-200") +
                      (attempted ? " bg-indigo-50" : " bg-white") +
                      (reviewWrong ? " bg-rose-50" : "")
                    }
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="mt-5 grid gap-2">
              {!submitted ? (
                <button onClick={handleSubmit} className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-emerald-600 text-white hover:bg-emerald-700">
                  Submit Paper
                </button>
              ) : (
                <>
                  <div className="rounded-xl border p-3 text-sm">
                    <div>Marks: <b>{computeScore().marks}</b></div>
                    <div>Correct: <b>{computeScore().correct}</b> • Wrong: <b>{computeScore().wrong}</b> • Unattempted: <b>{computeScore().unattempted}</b></div>
                    <div>Accuracy: <b>{computeScore().accuracy}%</b></div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 mt-2">
                    <button onClick={handleRestart} className="px-3 py-2 rounded-xl border">Restart</button>
                    <button onClick={() => setReviewMode((v) => !v)} className="px-3 py-2 rounded-xl border"> {reviewMode ? "Hide Review" : "Review All"} </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    <button onClick={() => {
                      const payload = { stats: computeScore(), answers, questions: QUESTIONS, negative: NEGATIVE_MARKING, marksPerQ: MARKS_PER_Q, durationMin };
                      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement("a"); a.href = url; a.download = "exam-report.json"; a.click(); URL.revokeObjectURL(url);
                    }} className="px-3 py-2 rounded-xl border">Download JSON</button>
                    <button onClick={downloadPDF} className="px-3 py-2 rounded-xl border">Download PDF</button>
                    <button onClick={emailReport} className="px-3 py-2 rounded-xl border">Email</button>
                  </div>
                </>
              )}
            </div>
          </aside>
        </div>

        {submitted && (
          <div ref={reportRef} className="mt-6 space-y-4">
            <h3 className="text-xl font-semibold">Review – Answers & Solutions</h3>
            {QUESTIONS.map((q, idx) => {
              const sel = answers[q.id];
              return (
                <div key={q.id} className="bg-white rounded-2xl shadow p-5">
                  <div className="text-sm text-slate-500 mb-1">Q{idx + 1} • {q.topic}</div>
                  <div className="font-medium mb-1">{q.textHi}</div>
                  <div className="text-slate-500 mb-2">{q.textEn}</div>
                  <ul className="grid gap-1">
                    {q.options.map((opt, i) => (
                      <li key={i} className={"px-3 py-2 rounded-lg border " + (i === q.correctIndex ? "border-emerald-400 bg-emerald-50" : i === sel ? "border-rose-400 bg-rose-50" : "border-slate-200 bg-white") }>
                        <span className="font-semibold mr-1">{String.fromCharCode(65 + i)})</span>
                        <span className="mr-1">{opt.hi}</span>
                        <span className="text-slate-500">— {opt.en}</span>
                        {i === q.correctIndex && <span className="ml-2 text-emerald-700 text-xs">(Correct)</span>}
                        {i === sel && i !== q.correctIndex && <span className="ml-2 text-rose-700 text-xs">(Your Answer)</span>}
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        )}

        <footer className="text-center text-xs text-slate-500 mt-10">
          Negative Marking: {NEGATIVE_MARKING} | Marks per Question: {MARKS_PER_Q} | Duration: {Math.round(secondsLeft/60)} min (default {DEFAULT_DURATION_MIN} min)
        </footer>
      </div>
    </div>
  );
}

function Card({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl shadow p-4">
      <div className="text-sm text-slate-500">{label}</div>
      <div className="text-xl font-semibold">{value}</div>
    </div>
  );
}
