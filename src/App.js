import React, { useState, useRef, useEffect } from 'react';

// --- SVG Icon Components ---
const UploadIcon = () => (
    <svg className="w-12 h-12 mx-auto text-gray-400" stroke="currentColor" fill="none" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
);

const LoadingSpinner = () => (
    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
    </svg>
);

const AlertIcon = () => (
    <svg className="w-6 h-6 text-red-400 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
);

const API_KEY = process.env.REACT_APP_API_KEY;

// --- UI Components ---

const AlertBox = ({ message, onClose }) => (
    <div className="fixed top-5 right-5 bg-red-800/90 border border-red-600 text-white px-4 py-3 rounded-lg shadow-lg flex items-center z-50 animate-pulse">
        <AlertIcon />
        <span>{message}</span>
        <button onClick={onClose} className="ml-4 text-red-200 hover:text-white font-bold text-2xl leading-none">&times;</button>
    </div>
);

const AccordionItem = ({ children }) => {
    return (
        <div className="border-b border-gray-700 py-3">
           <p className="text-gray-300 text-base">{children}</p>
        </div>
    );
};

const KeywordPill = ({ keyword, type }) => {
    const baseClasses = "px-4 py-2 rounded-full text-sm font-semibold transition-all duration-300 transform hover:scale-105 hover:shadow-lg";
    const typeClasses = type === 'matched'
        ? "bg-green-500/20 text-green-300 shadow-green-500/20"
        : "bg-red-500/20 text-red-300 shadow-red-500/20";
    return <span className={`${baseClasses} ${typeClasses}`}>{keyword}</span>;
};

const ScoreDonut = ({ score }) => {
    const circumference = 2 * Math.PI * 50;
    const [offset, setOffset] = useState(circumference);

    useEffect(() => {
        const progress = score / 100;
        const newOffset = circumference * (1 - progress);
        // Animate the stroke-dashoffset property
        const animationFrame = requestAnimationFrame(() => setOffset(newOffset));
        return () => cancelAnimationFrame(animationFrame);
    }, [score, circumference]);

    const scoreColor = score > 80 ? 'text-green-400' : score > 60 ? 'text-yellow-400' : 'text-red-400';

    return (
        <div className="relative w-48 h-48 flex items-center justify-center">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 120 120">
                <circle className="text-gray-700" strokeWidth="10" stroke="currentColor" fill="transparent" r="50" cx="60" cy="60" />
                <circle
                    className={`${scoreColor} transition-all duration-1000 ease-out`}
                    strokeWidth="10"
                    strokeDasharray={circumference}
                    strokeDashoffset={offset}
                    stroke="currentColor"
                    fill="transparent"
                    r="50"
                    cx="60"
                    cy="60"
                    strokeLinecap="round"
                />
            </svg>
            <span className={`absolute text-5xl font-bold ${scoreColor}`}>{score}%</span>
        </div>
    );
};

// Chance of Hire Card (derived heuristic using analysis score + keyword coverage)
const HireChanceCard = ({ analysis }) => {
    if (!analysis) return null;
    const matched = analysis.keywords?.matched?.length || 0;
    const missing = analysis.keywords?.missing?.length || 0;
    const coverage = (matched + missing) > 0 ? matched / (matched + missing) : 0;
    // Weighted heuristic: 70% base score + 30% keyword coverage
    const chanceValue = Math.min(100, Math.round(analysis.score * 0.7 + coverage * 100 * 0.3));
    const tier = chanceValue >= 85 ? 'Excellent' : chanceValue >= 70 ? 'Strong' : chanceValue >= 55 ? 'Moderate' : 'Low';
    const barColor = tier === 'Excellent' ? 'from-emerald-400 to-green-500' : tier === 'Strong' ? 'from-blue-400 to-indigo-500' : tier === 'Moderate' ? 'from-amber-400 to-orange-500' : 'from-rose-400 to-red-500';
    return (
        <div className="bg-gray-900/60 border border-gray-700 rounded-xl p-5 w-full shadow-lg space-y-4">
            <div className="flex items-center justify-between">
                <h4 className="text-lg font-semibold text-gray-200">Estimated Hire Chance</h4>
                <span className="text-sm px-2 py-1 rounded-full bg-white/10 text-gray-300">{tier}</span>
            </div>
            <div className="flex items-end gap-4">
                <div className="text-5xl font-extrabold bg-clip-text text-transparent bg-gradient-to-r from-cyan-300 to-blue-400 drop-shadow">{chanceValue}%</div>
                <div className="flex-1 text-xs text-gray-400 leading-relaxed">
                    This projection blends overall AI score (70%) with keyword alignment (30%). Improve by addressing missing keywords and refining summary impact metrics.
                </div>
            </div>
            <div className="space-y-2">
                <div className="h-3 w-full rounded-full bg-gray-700 overflow-hidden">
                    <div className={`h-full bg-gradient-to-r ${barColor} transition-all`} style={{ width: `${chanceValue}%` }} />
                </div>
                <div className="flex justify-between text-[11px] text-gray-500">
                    <span>Score Weight</span>
                    <span>Keywords Weight</span>
                </div>
                <div className="flex gap-2">
                    <div className="flex-1 h-2 rounded bg-blue-500/30 relative">
                        <div className="absolute inset-y-0 left-0 bg-blue-500 rounded" style={{ width: `${analysis.score}%` }} />
                    </div>
                    <div className="flex-1 h-2 rounded bg-emerald-500/30 relative">
                        <div className="absolute inset-y-0 left-0 bg-emerald-500 rounded" style={{ width: `${Math.round(coverage * 100)}%` }} />
                    </div>
                </div>
                <div className="flex justify-between text-[10px] text-gray-500">
                    <span>{analysis.score}% base</span>
                    <span>{Math.round(coverage * 100)}% coverage</span>
                </div>
            </div>
        </div>
    );
};

// --- Main App Component ---
export default function App() {
    const [resumeText, setResumeText] = useState('');
    const [jobDescription, setJobDescription] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [analysisResult, setAnalysisResult] = useState(null);
    const [isInitialState, setIsInitialState] = useState(true);
    const [error, setError] = useState(null);
    const [isPdfLibReady, setIsPdfLibReady] = useState(false);
    const [isDragging, setIsDragging] = useState(false);
    const [uploadedFileName, setUploadedFileName] = useState(null);
    const [uploadStatus, setUploadStatus] = useState('idle'); // idle | parsing | success | failed
    const pdfjsLibRef = useRef(null);
    const analyzerSectionRef = useRef(null);
    const fileInputRef = useRef(null);

    // Effect to load the PDF.js library from a CDN
    useEffect(() => {
        const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.6.347/pdf.min.js';
        script.onload = () => {
            pdfjsLibRef.current = window['pdfjs-dist/build/pdf'];
            pdfjsLibRef.current.GlobalWorkerOptions.workerSrc = 'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/2.6.347/pdf.worker.min.js';
            setIsPdfLibReady(true);
        };
        document.body.appendChild(script);
        return () => {
            document.body.removeChild(script);
        };
    }, []);

    // Helper function to extract text from a PDF file
    const getTextFromPDF = (file) => {
        return new Promise((resolve, reject) => {
            if (!pdfjsLibRef.current) {
                return reject(new Error("PDF.js library not loaded yet."));
            }
            const reader = new FileReader();
            reader.onload = async (event) => {
                try {
                    const typedarray = new Uint8Array(event.target.result);
                    const pdf = await pdfjsLibRef.current.getDocument({ data: typedarray }).promise;
                    let text = '';
                    for (let i = 1; i <= pdf.numPages; i++) {
                        const page = await pdf.getPage(i);
                        const textContent = await page.getTextContent();
                        text += textContent.items.map(s => s.str).join(' ') + '\n';
                    }
                    resolve(text);
                } catch (pdfError) {
                    reject(pdfError);
                }
            };
            reader.onerror = reject;
            reader.readAsArrayBuffer(file);
        });
    };

    const processFile = async (file) => {
        if (file && file.type === "application/pdf") {
            try {
                setUploadStatus('parsing');
                const text = await getTextFromPDF(file);
                setResumeText(text);
                setUploadedFileName(file.name);
                setUploadStatus('success');
                setError(null);
            } catch (err) {
                console.error("Failed to parse PDF:", err);
                setError("Could not read the PDF file. It might be corrupted or protected.");
                setUploadedFileName(null);
                setUploadStatus('failed');
            }
        } else {
            setError("Please upload a valid PDF file.");
            setUploadedFileName(null);
            setUploadStatus('failed');
        }
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files.length > 0) {
            processFile(e.target.files[0]);
        }
    };

    // Drag and Drop Handlers
    const handleDragOver = (e) => {
        e.preventDefault();
        e.stopPropagation();
    };

    const handleDragEnter = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (isPdfLibReady) setIsDragging(true);
    };

    const handleDragLeave = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragging(false);
        if (isPdfLibReady && e.dataTransfer.files && e.dataTransfer.files.length > 0) {
            processFile(e.dataTransfer.files[0]);
            e.dataTransfer.clearData();
        }
    };
    
    // Function to call the Gemini API using fetch
    const analyzeResume = async (resume, jd) => {
        const prompt = `
            You are an expert AI hiring manager. Analyze the following resume against the job description.
            Provide a detailed analysis in a JSON object with this exact structure: 
            {
              "score": integer (0-100),
              "summary": "string",
              "keywords": { "matched": ["string"], "missing": ["string"] },
              "suggestions": ["string"]
            }

            Resume:
            ---
            ${resume}
            ---
            
            Job Description:
            ---
            ${jd}
            ---
        `;
        
        const apiKey = API_KEY; // This will be handled by the environment.
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;

        const payload = {
            contents: [{ role: "user", parts: [{ text: prompt }] }],
            generationConfig: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: "OBJECT",
                    properties: {
                        score: { type: "INTEGER" },
                        summary: { type: "STRING" },
                        keywords: {
                            type: "OBJECT",
                            properties: {
                                matched: { type: "ARRAY", items: { type: "STRING" } },
                                missing: { type: "ARRAY", items: { type: "STRING" } }
                            },
                            required: ["matched", "missing"]
                        },
                        suggestions: { type: "ARRAY", items: { type: "STRING" } }
                    },
                    required: ["score", "summary", "keywords", "suggestions"]
                }
            }
        };

        try {
            const response = await fetch(apiUrl, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                const errorBody = await response.json();
                console.error("API Error Response:", errorBody);
                throw new Error(`API request failed with status ${response.status}`);
            }

            const result = await response.json();
            
            if (result.candidates?.[0]?.content?.parts?.[0]?.text) {
                const jsonText = result.candidates[0].content.parts[0].text;
                return JSON.parse(jsonText);
            } else {
                console.error("API response is not in the expected format:", result);
                throw new Error("Invalid response structure from AI.");
            }

        } catch (err) {
            console.error("API call or JSON parsing failed:", err);
            setError("Analysis failed. The AI might be overloaded or the API key is invalid. Please try again.");
            return null;
        }
    };

    const handleAnalyzeClick = async () => {
        if (!resumeText || !jobDescription) {
            setError("Please provide both a resume and a job description.");
            return;
        }
        
        setIsLoading(true);
        setIsInitialState(false);
        setAnalysisResult(null);
        setError(null);

        const result = await analyzeResume(resumeText, jobDescription);
        
        if (result) {
            setAnalysisResult(result);
        }
        
        setIsLoading(false);
    };

    const scrollToAnalyzer = () => {
        analyzerSectionRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    return (
        <div className="bg-gray-900 text-white min-h-screen font-sans scroll-smooth">
            {error && <AlertBox message={error} onClose={() => setError(null)} />}
            <section className="h-screen flex flex-col items-center justify-center text-center p-8 bg-cover bg-center" style={{ backgroundImage: 'linear-gradient(rgba(17, 24, 39, 0.85), rgba(17, 24, 39, 1))' }}>
                <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-4">
                    Land Your Dream Job.
                </h1>
                <div className="relative mb-12">
                    <h2
                        className="text-5xl md:text-7xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-blue-300 via-cyan-200 to-blue-400"
                    >
                        Perfect Your Resume with AI.
                    </h2>
                    <h2
                        aria-hidden="true"
                        className="pointer-events-none select-none text-5xl md:text-7xl font-extrabold tracking-tight absolute top-full left-0 w-full bg-clip-text text-transparent bg-gradient-to-r from-blue-300 via-cyan-200 to-blue-400"
                        style={{
                            transform: 'scaleY(-1)',
                            opacity: 0.45,
                            filter: 'blur(2px)',
                            WebkitMaskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.35), rgba(0,0,0,0))',
                            maskImage: 'linear-gradient(to bottom, rgba(0,0,0,0.35), rgba(0,0,0,0))'
                        }}
                    >
                        Perfect Your Resume with AI.
                    </h2>
                </div>
                <p className="max-w-2xl mx-auto text-lg text-gray-300 mb-10">
                    Get an instant analysis of your resume against any job description. Identify missing keywords, get actionable suggestions, and boost your chances of getting hired.
                </p>
                <button
                    onClick={scrollToAnalyzer}
                    className="px-8 py-4 bg-blue-600 text-white font-bold rounded-full text-lg transition-all duration-300 transform hover:scale-105 hover:bg-blue-500 shadow-lg shadow-blue-600/30 hover:shadow-blue-500/50"
                >
                    Get Started
                </button>
            </section>

            <main ref={analyzerSectionRef} className="container mx-auto p-4 md:p-10">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
                    <div className="space-y-8">
                        <div className="bg-gray-800/50 p-6 rounded-2xl shadow-2xl border border-gray-700">
                            <h3 className="text-2xl font-bold mb-4 text-blue-300">1. Upload or Paste Resume</h3>
                            <label 
                                htmlFor="file-upload"
                                className={`mt-2 flex flex-col items-center justify-center rounded-lg border-2 border-dashed px-6 py-10 transition-colors duration-300 ${isDragging ? 'border-blue-500 bg-gray-700/50' : 'border-gray-600 hover:border-blue-500'} ${isPdfLibReady ? 'cursor-pointer' : 'cursor-wait'}`}
                                onDragEnter={handleDragEnter}
                                onDragLeave={handleDragLeave}
                                onDragOver={handleDragOver}
                                onDrop={handleDrop}
                            >
                                <UploadIcon />
                                <input id="file-upload" ref={fileInputRef} name="file-upload" type="file" className="sr-only" onChange={handleFileChange} accept=".pdf" disabled={!isPdfLibReady} />
                                {isPdfLibReady ? (
                                    <p className="mt-2 text-sm text-gray-400">
                                        <span className="font-semibold">Click to upload, or drag and drop</span>
                                    </p>
                                ) : (
                                    <p className="mt-2 text-sm text-gray-500">Initializing PDF Reader...</p>
                                )}
                                <p className="text-xs text-gray-500 mt-1">PDF (MAX. 10MB)</p>
                                {uploadStatus !== 'idle' && (
                                    <div className="mt-4 w-full flex flex-col items-center text-sm">
                                        {uploadStatus === 'parsing' && (
                                            <span className="text-blue-300 animate-pulse">Parsing PDF...</span>
                                        )}
                                        {uploadStatus === 'success' && (
                                            <span className="flex items-center gap-2 text-green-400 font-medium">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                                                {uploadedFileName}
                                            </span>
                                        )}
                                        {uploadStatus === 'failed' && (
                                            <span className="flex items-center gap-2 text-red-400 font-medium">
                                                <svg className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                                                Upload failed
                                            </span>
                                        )}
                                    </div>
                                )}
                            </label>
                             <textarea
                                value={resumeText}
                                onChange={(e) => setResumeText(e.target.value)}
                                rows="8"
                                className="mt-4 w-full p-4 bg-gray-900 border-2 border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300"
                                placeholder="...or paste your resume text here."
                            ></textarea>
                        </div>

                        <div className="bg-gray-800/50 p-6 rounded-2xl shadow-2xl border border-gray-700">
                            <h3 className="text-2xl font-bold mb-4 text-blue-300">2. Paste Job Description</h3>
                            <textarea
                                value={jobDescription}
                                onChange={(e) => setJobDescription(e.target.value)}
                                rows="10"
                                className="w-full p-4 bg-gray-900 border-2 border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-300"
                                placeholder="Paste the full job description here..."
                            ></textarea>
                        </div>
                        
                        <button
                            onClick={handleAnalyzeClick}
                            disabled={isLoading || !isPdfLibReady}
                            className="w-full flex items-center justify-center px-8 py-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold rounded-full text-lg transition-all duration-300 transform hover:scale-105 hover:shadow-lg hover:shadow-blue-600/40 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            {isLoading ? <><LoadingSpinner /> Analyzing...</> : 'Analyze My Resume'}
                        </button>
                        {analysisResult && (
                            <HireChanceCard analysis={analysisResult} />
                        )}
                    </div>

                    <div className="bg-gray-800/50 p-6 rounded-2xl shadow-2xl border border-gray-700 min-h-[500px] flex flex-col">
                        {isInitialState && (
                            <div className="m-auto text-center">
                                <h3 className="text-2xl font-bold text-gray-400">Your analysis will appear here.</h3>
                                <p className="text-gray-500 mt-2">Provide a resume and job description to get started.</p>
                            </div>
                        )}
                        {isLoading && (
                            <div className="space-y-8 animate-pulse p-4">
                                <div className="flex justify-center"><div className="w-48 h-48 bg-gray-700 rounded-full"></div></div>
                                <div className="h-4 bg-gray-700 rounded w-full mt-4"></div>
                                <div className="space-y-4 mt-8">
                                    <div className="h-6 bg-gray-700 rounded w-1/4"></div>
                                    <div className="flex flex-wrap gap-2"><div className="h-8 bg-gray-700 rounded-full w-24"></div><div className="h-8 bg-gray-700 rounded-full w-32"></div></div>
                                </div>
                                <div className="space-y-4 mt-8">
                                    <div className="h-6 bg-gray-700 rounded w-1/4"></div><div className="h-12 bg-gray-700 rounded"></div><div className="h-12 bg-gray-700 rounded"></div>
                                </div>
                            </div>
                        )}
                        {analysisResult && (
                            <div className="flex flex-col items-center space-y-8">
                                <h2 className="text-3xl font-bold text-center">Analysis Complete</h2>
                                <ScoreDonut score={analysisResult.score} />
                                <p className="text-center text-gray-300 max-w-md italic">"{analysisResult.summary}"</p>
                                <div className="w-full space-y-6 pt-4">
                                    <div>
                                        <h4 className="text-xl font-bold mb-4 text-green-400">Matched Keywords</h4>
                                        <div className="flex flex-wrap gap-3">
                                            {analysisResult.keywords.matched.length > 0 ? 
                                                analysisResult.keywords.matched.map(k => <KeywordPill key={k} keyword={k} type="matched" />) :
                                                <p className="text-gray-400 text-sm">No direct keyword matches found.</p>
                                            }
                                        </div>
                                    </div>
                                    <div>
                                        <h4 className="text-xl font-bold mb-4 text-red-400">Missing Keywords</h4>
                                        <div className="flex flex-wrap gap-3">
                                            {analysisResult.keywords.missing.length > 0 ?
                                                analysisResult.keywords.missing.map(k => <KeywordPill key={k} keyword={k} type="missing" />) :
                                                <p className="text-gray-400 text-sm">No crucial missing keywords identified.</p>
                                            }
                                        </div>
                                    </div>
                                    <div>
                                        <h4 className="text-xl font-bold mb-4 text-blue-300">AI Suggestions</h4>
                                        <div className="space-y-2">
                                            {analysisResult.suggestions.map((s, i) => <AccordionItem key={i}>{s}</AccordionItem>)}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </main>
            {/* Footer removed as requested */}
        </div>
    );
}