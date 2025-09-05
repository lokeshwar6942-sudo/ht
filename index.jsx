"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import { Plus, Edit, Trash, Calendar, Clock, BookOpen, Search, Briefcase, Target, CheckCircle2, ListTodo, Settings, Rss, BarChart2, X, Sun, Moon, Palette, Sparkles, FileText, ListChecks, Play, Pause, RefreshCw } from "lucide-react";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';

//============== MOCK UI COMPONENTS (for standalone functionality) ==============//
const Button = ({ children, className = '', ...props }) => <button className={`transition-all duration-200 ${className}`} {...props}>{children}</button>;
const Input = ({ className = '', ...props }) => <input className={`${className}`} {...props} />;
const Textarea = ({ className = '', ...props }) => <textarea className={`${className}`} {...props} />;
const Card = ({ children, className = '', ...props }) => <div className={`${className}`} {...props}>{children}</div>;
const CardHeader = ({ children, ...props }) => <div {...props}>{children}</div>;
const CardTitle = ({ children, ...props }) => <h2 {...props}>{children}</h2>;
const CardContent = ({ children, ...props }) => <div {...props}>{children}</div>;

//============== TYPES ==============//
type Project = { id: string; name: string; color: string; };
type Note = { id: string; title: string; content: string; createdAt: Date; tags: string[]; projectId: string | null; };
type Event = { id: string; title: string; date: string; time: string; description: string; priority: 'low' | 'medium' | 'high'; type: 'study' | 'meeting' | 'deadline' | 'appointment'; status: 'pending' | 'completed'; projectId: string | null; };
type Update = { title: string; summary: string; uri: string; };
type UserPreferences = { name: string; theme: 'light' | 'dark'; accentColor: string; interests: string[]; };

const projectColors = ['#3b82f6', '#16a34a', '#f97316', '#8b5cf6', '#ef4444', '#14b8a6', '#d946ef', '#eab308'];
const accentColors = ['#3b82f6', '#16a34a', '#ef4444', '#8b5cf6', '#f97316', '#14b8a6'];

//============== HELPER & VIEW COMPONENTS ==============//

const Tooltip = ({ text, children }) => (
    <div className="relative group flex items-center">
        {children}
        <div className="absolute bottom-full mb-2 w-max bg-slate-800 text-white text-xs rounded-md py-1 px-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none whitespace-nowrap z-20">
            {text}
        </div>
    </div>
);

const NavButton = ({ Icon, label, isActive, ...props }) => (
    <Button {...props} className={`flex items-center gap-2 px-4 py-2 text-sm font-semibold rounded-full transition-colors duration-200 ${isActive ? 'bg-accent text-white' : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-700/60'}`}>
        <Icon className="w-4 h-4" />
        <span className="hidden md:inline">{label}</span>
    </Button>
);

const UpdatesView = ({ updates, isLoading, error, onRefresh }) => (
    <div className="space-y-4 animate-fade-in">
        <div className="flex justify-between items-center">
             <h2 className="text-xl font-bold text-slate-800 dark:text-white">Your Updates Feed</h2>
             <Tooltip text="Refresh the news feed">
                <Button onClick={onRefresh} disabled={isLoading} className="px-4 py-2 text-sm font-semibold bg-white dark:bg-slate-800 rounded-full shadow-sm hover:bg-slate-100 dark:hover:bg-slate-700 disabled:opacity-50">
                    {isLoading ? 'Loading...' : 'Refresh'}
                </Button>
             </Tooltip>
        </div>
        {isLoading && <div className="text-center p-10">Loading your feed...</div>}
        {error && <div className="text-center p-10 bg-red-500/10 text-red-500 rounded-2xl shadow-sm">{error}</div>}
        {!isLoading && !error && updates.length === 0 && <div className="text-center p-10 bg-white dark:bg-slate-800 rounded-2xl shadow-sm">No updates found. Try adding more interests in settings!</div>}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {updates.map((update, index) => (
                <a href={update.uri} target="_blank" rel="noopener noreferrer" key={index} className="block p-5 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md rounded-2xl shadow-sm hover:shadow-lg transition-shadow duration-300 border border-black/5 dark:border-white/10">
                    <h3 className="font-bold text-accent mb-2">{update.title}</h3>
                    <p className="text-sm text-slate-600 dark:text-slate-300">{update.summary}</p>
                </a>
            ))}
        </div>
    </div>
);

const AnalyticsView = ({ data }) => (
    <div className="p-4 sm:p-6 bg-white dark:bg-slate-800 rounded-2xl shadow-sm animate-fade-in">
        <h2 className="text-xl font-bold text-slate-800 dark:text-white mb-4">Your Productivity Trend</h2>
        <p className="text-sm text-slate-500 mb-6">Tasks completed in the last 30 days.</p>
        <div style={{ width: '100%', height: 350 }}>
            <ResponsiveContainer>
                <LineChart data={data} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(128, 128, 128, 0.2)" />
                    <XAxis dataKey="name" stroke="rgb(100 116 139)" fontSize={12} />
                    <YAxis allowDecimals={false} stroke="rgb(100 116 139)" fontSize={12} />
                    <RechartsTooltip contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.8)', backdropFilter: 'blur(4px)', border: '1px solid rgba(0,0,0,0.1)', borderRadius: '0.5rem' }} />
                    <Line type="monotone" dataKey="completed" stroke="var(--accent-color)" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 8 }} />
                </LineChart>
            </ResponsiveContainer>
        </div>
    </div>
);

const SettingsModal = ({ prefs, setPrefs, onClose }) => {
    const [interests, setInterests] = useState(prefs.interests.join(', '));
    const handleSave = () => {
        setPrefs({...prefs, interests: interests.split(',').map(i => i.trim()).filter(Boolean)});
        onClose();
    };

    return (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
            <div className="relative bg-white dark:bg-slate-800 w-full max-w-md p-6 rounded-2xl shadow-xl border border-black/5 dark:border-white/10">
                <Tooltip text="Close">
                    <Button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-200/60 dark:hover:bg-slate-700/60"><X className="w-5 h-5" /></Button>
                </Tooltip>
                <h2 className="text-xl font-bold mb-6">Settings</h2>
                <div className="space-y-6">
                    <div>
                        <label className="text-sm font-medium mb-2 block">Your Name</label>
                        <input value={prefs.name} onChange={e => setPrefs({...prefs, name: e.target.value})} className="w-full p-2 bg-slate-100 dark:bg-slate-700 rounded-lg border-transparent focus:ring-2 focus:ring-accent" />
                    </div>
                    <div>
                        <label className="text-sm font-medium mb-2 block">Theme</label>
                        <div className="flex items-center gap-2 p-1 bg-slate-200 dark:bg-slate-700 rounded-full">
                            <Tooltip text="Light Theme"><Button onClick={() => setPrefs({...prefs, theme: 'light'})} className={`w-full flex justify-center items-center gap-2 p-2 rounded-full text-sm ${prefs.theme === 'light' ? 'bg-white dark:bg-slate-600 shadow-sm' : ''}`}><Sun className="w-4 h-4"/> Light</Button></Tooltip>
                            <Tooltip text="Dark Theme"><Button onClick={() => setPrefs({...prefs, theme: 'dark'})} className={`w-full flex justify-center items-center gap-2 p-2 rounded-full text-sm ${prefs.theme === 'dark' ? 'bg-slate-900 text-white shadow-sm' : ''}`}><Moon className="w-4 h-4"/> Dark</Button></Tooltip>
                        </div>
                    </div>
                    <div>
                        <label className="text-sm font-medium mb-2 block">Accent Color</label>
                        <div className="flex items-center gap-2">
                            {accentColors.map(color => (
                                <Tooltip text="Set Accent Color" key={color}>
                                    <button onClick={() => setPrefs({...prefs, accentColor: color})} className={`w-8 h-8 rounded-full transition-transform duration-200 hover:scale-110 ${prefs.accentColor === color ? 'ring-2 ring-offset-2 dark:ring-offset-slate-800 ring-accent' : ''}`} style={{backgroundColor: color}}></button>
                                </Tooltip>
                            ))}
                        </div>
                    </div>
                    <div>
                        <label className="text-sm font-medium mb-2 block">Interests for Updates Feed</label>
                        <input value={interests} onChange={e => setInterests(e.target.value)} placeholder="AI, React, Space Exploration..." className="w-full p-2 bg-slate-100 dark:bg-slate-700 rounded-lg border-transparent focus:ring-2 focus:ring-accent" />
                        <p className="text-xs text-slate-500 mt-1">Separate interests with a comma.</p>
                    </div>
                </div>
                <Button onClick={handleSave} className="w-full mt-8 py-2.5 bg-accent text-white font-semibold rounded-lg shadow-md hover:shadow-lg transition-all">Save & Close</Button>
            </div>
        </div>
    );
};

const AiModal = ({ title, content, isLoading, onClose }) => (
     <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
        <div className="relative bg-white dark:bg-slate-800 w-full max-w-lg p-6 rounded-2xl shadow-xl border border-black/5 dark:border-white/10">
            <Tooltip text="Close">
                <Button onClick={onClose} className="absolute top-4 right-4 p-2 rounded-full hover:bg-slate-200/60 dark:hover:bg-slate-700/60"><X className="w-5 h-5" /></Button>
            </Tooltip>
            <h2 className="text-xl font-bold mb-4 flex items-center gap-2"><Sparkles className="text-accent"/>{title}</h2>
            <div className="max-h-[60vh] overflow-y-auto pr-4 -mr-4 text-sm text-slate-700 dark:text-slate-300 whitespace-pre-wrap">
                {isLoading ? <div className="text-center p-8">Generating...</div> : <div dangerouslySetInnerHTML={{ __html: content.replace(/\n/g, '<br />') }} />}
            </div>
        </div>
    </div>
);

const FocusTimer = () => {
    const WORK_MINUTES = 25 * 60;
    const BREAK_MINUTES = 5 * 60;
    const [time, setTime] = useState(WORK_MINUTES);
    const [isActive, setIsActive] = useState(false);
    const [mode, setMode] = useState<'work' | 'break'>('work');

    useEffect(() => {
        let interval = null;
        if (isActive && time > 0) {
            interval = setInterval(() => {
                setTime(time => time - 1);
            }, 1000);
        } else if (time === 0) {
            // Simple notification for mode switch
            alert(mode === 'work' ? "Time for a break!" : "Back to work!");
            const newMode = mode === 'work' ? 'break' : 'work';
            setMode(newMode);
            setTime(newMode === 'work' ? WORK_MINUTES : BREAK_MINUTES);
            setIsActive(false);
        }
        return () => clearInterval(interval);
    }, [isActive, time, mode]);

    const toggleTimer = () => setIsActive(!isActive);
    const resetTimer = () => {
        setIsActive(false);
        setTime(mode === 'work' ? WORK_MINUTES : BREAK_MINUTES);
    };

    const formatTime = (seconds) => `${Math.floor(seconds / 60)}:${('0' + seconds % 60).slice(-2)}`;
    
    return (
        <Card className="bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl rounded-2xl shadow-lg ring-1 ring-black/5 p-4 flex flex-col items-center justify-center">
            <div className={`text-5xl font-bold font-mono ${mode === 'work' ? 'text-accent' : 'text-green-500'}`}>{formatTime(time)}</div>
            <div className="text-sm text-slate-500 dark:text-slate-400 mb-4">{mode === 'work' ? "Focus Session" : "Short Break"}</div>
            <div className="flex items-center gap-3">
                <Tooltip text={isActive ? "Pause" : "Start"}>
                    <Button onClick={toggleTimer} className="p-3 bg-white dark:bg-slate-700 rounded-full shadow-md">
                        {isActive ? <Pause className="w-5 h-5"/> : <Play className="w-5 h-5"/>}
                    </Button>
                </Tooltip>
                 <Tooltip text="Reset">
                    <Button onClick={resetTimer} className="p-3 bg-white dark:bg-slate-700 rounded-full shadow-md">
                        <RefreshCw className="w-5 h-5"/>
                    </Button>
                </Tooltip>
            </div>
        </Card>
    );
};


const HubView = ({ projects, setProjects, notes, setNotes, events, setEvents, filter, setFilter, callGemini, setAiModalContent }) => {
    // State
    const [searchNote, setSearchNote] = useState("");
    const [newNote, setNewNote] = useState({ title: "", content: "", tags: "", projectId: "" });
    const [editingNoteId, setEditingNoteId] = useState(null);
    const [editNoteData, setEditNoteData] = useState({ title: "", content: "", tags: "", projectId: "" });
    
    const [searchEvent, setSearchEvent] = useState("");
    const [newEvent, setNewEvent] = useState({ title: "", date: "", time: "", description: "", priority: "medium", type: "study", projectId: "" });
    const [editingEventId, setEditingEventId] = useState(null);
    const [editEventData, setEditEventData] = useState({});

    // Filtered data
    const filteredNotes = notes.filter(note => (filter.type === 'all' || note.projectId === filter.id) && (note.title.toLowerCase().includes(searchNote.toLowerCase()) || note.content.toLowerCase().includes(searchNote.toLowerCase())));
    const filteredEvents = events.filter(event => (filter.type === 'all' || event.projectId === filter.id) && (event.title.toLowerCase().includes(searchEvent.toLowerCase()) || event.description.toLowerCase().includes(searchEvent.toLowerCase()))).sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
        
    // Styling & Helpers
    const cardClasses = "bg-white/60 dark:bg-slate-800/60 backdrop-blur-xl rounded-2xl shadow-lg ring-1 ring-black/5 transition-all duration-300 hover:shadow-2xl animate-fade-in";
    const inputClasses = "w-full bg-white/50 dark:bg-slate-700/50 rounded-lg border-0 ring-1 ring-inset ring-gray-300/50 dark:ring-slate-600/50 focus:ring-2 focus:ring-inset focus:ring-accent transition-shadow duration-200 placeholder:text-gray-400 dark:placeholder:text-slate-400";
    const formButtonClasses = "w-full rounded-lg bg-accent text-white font-semibold py-2.5 shadow-md hover:shadow-lg hover:scale-[1.02] active:scale-[0.98] transition-all duration-200";
    const formTitleClasses = "text-lg font-bold text-slate-800 dark:text-slate-200 mb-3";
    const getProjectById = (id) => projects.find(p => p.id === id);
    
    // Handlers
    const handleAddNote = () => { if (newNote.title.trim()) { setNotes([{...newNote, id: Date.now().toString(), createdAt: new Date(), tags: newNote.tags.split(',').map(t=>t.trim()).filter(Boolean)}, ...notes]); setNewNote({ title: "", content: "", tags: "", projectId: "" }); }};
    const handleUpdateNote = () => { if (editingNoteId) { setNotes(notes.map(n => n.id === editingNoteId ? {...n, ...editNoteData, tags: editNoteData.tags.split(',').map(t=>t.trim()).filter(Boolean)} : n)); setEditingNoteId(null); }};
    const handleDeleteNote = (id) => setNotes(notes.filter(n => n.id !== id));
    
    const handleAddEvent = () => { if (newEvent.title.trim()) { setEvents([{...newEvent, id: Date.now().toString(), status: 'pending'}, ...events]); setNewEvent({ title: "", date: "", time: "", description: "", priority: "medium", type: "study", projectId: "" }); }};
    const handleUpdateEvent = () => { if (editingEventId) { setEvents(events.map(e => e.id === editingEventId ? {...e, ...editEventData} : e)); setEditingEventId(null); }};
    const handleDeleteEvent = (id) => setEvents(events.filter(e => e.id !== id));
    const toggleEventStatus = (id) => setEvents(events.map(e => e.id === id ? {...e, status: e.status === 'pending' ? 'completed' : 'pending'} : e));
    
    // AI Handlers
    const handleSummarizeNote = async (noteContent) => { setAiModalContent({ title: 'Summary', content: '', isLoading: true }); const summary = await callGemini("Summarize this text concisely in a few bullet points, using markdown for formatting.", noteContent); setAiModalContent({ title: 'Summary', content: summary, isLoading: false }); };
    const handleExtractActions = async (noteContent) => { setAiModalContent({ title: 'Action Items', content: '', isLoading: true }); const actions = await callGemini("Extract action items from this text. If none are found, say so. Present as a simple, clean bulleted list using markdown.", noteContent); setAiModalContent({ title: 'Action Items', content: actions, isLoading: false }); };
    const handleBreakdownTask = async (taskTitle, currentDescription) => { if (!taskTitle) return; const prompt = `The user is planning an event titled "${taskTitle}". Suggest a list of actionable sub-tasks or a checklist to help them. If the description is not empty, append this list to it.\n\nExisting Description:\n${currentDescription}`; const subtasks = await callGemini("You are a helpful assistant. Generate a checklist for the user's event.", prompt); if(editingEventId) { setEditEventData(prev => ({...prev, description: subtasks})); } else { setNewEvent(prev => ({...prev, description: subtasks})); } };
    const handleTidyNote = async () => { if (!newNote.content.trim()) return; const result = await callGemini("You are an expert note-taker. Analyze the following raw text and structure it. Your response must be a valid JSON object with three keys: 'title' (a concise title for the note), 'content' (the formatted note using markdown), and 'tags' (an array of 1-3 relevant string keywords).", newNote.content); try { const structuredNote = JSON.parse(result); setNewNote(prev => ({...prev, title: structuredNote.title, content: structuredNote.content, tags: structuredNote.tags.join(', ')})); } catch (e) { console.error("Failed to parse AI response:", e); alert("AI couldn't structure the note. Please try again.") } };

    const upcomingDeadlines = useMemo(() => events.filter(e => e.type === 'deadline' && e.status === 'pending' && new Date(e.date) >= new Date()).sort((a,b) => new Date(a.date) - new Date(b.date)).slice(0,3), [events]);

    return (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-6">
                <FocusTimer />
                 <Card className={cardClasses}>
                    <CardHeader><CardTitle className="flex items-center gap-2 text-slate-700 dark:text-slate-300 font-semibold"><Target />Upcoming Deadlines</CardTitle></CardHeader>
                    <CardContent>
                        {upcomingDeadlines.length > 0 ? (
                            <div className="space-y-2">
                                {upcomingDeadlines.map(d => (
                                    <div key={d.id} className="text-sm p-3 rounded-lg bg-rose-500/5 ring-1 ring-inset ring-rose-500/10">
                                        <div className="font-semibold text-rose-800 dark:text-rose-200">{d.title}</div>
                                        <div className="text-rose-600 dark:text-rose-300">Due: {new Date(d.date).toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}</div>
                                    </div>
                                ))}
                            </div>
                        ) : <p className="text-slate-500 text-center py-4">No upcoming deadlines. Great job!</p>}
                    </CardContent>
                </Card>
            </div>
            {/* Notes & Events sections follow */}
        </div>
    );
};


//============== MAIN COMPONENT ==============//
export default function ProductivityHub() {
    // State
    const [activeView, setActiveView] = useState<'hub' | 'updates' | 'analytics'>('hub');
    const [isSettingsOpen, setIsSettingsOpen] = useState(false);
    const [prefs, setPrefs] = useState({ name: "User", theme: 'light', accentColor: accentColors[0], interests: ['AI development', 'React'] });
    const [projects, setProjects] = useState([]);
    const [notes, setNotes] = useState([]);
    const [events, setEvents] = useState([]);
    const [updates, setUpdates] = useState([]);
    const [isLoadingUpdates, setIsLoadingUpdates] = useState(false);
    const [updatesError, setUpdatesError] = useState(null);
    const [filter, setFilter] = useState({ type: 'all', id: null });
    const [aiModalContent, setAiModalContent] = useState({ title: '', content: '', isLoading: false, isOpen: false });
    
    // Effects
    useEffect(() => {
        const getInitialState = (key, defaultValue, reviver) => {
            try { const saved = localStorage.getItem(key); return saved ? JSON.parse(saved, reviver) : defaultValue; }
            catch (error) { console.error(`Failed to parse ${key}:`, error); return defaultValue; }
        };
        setProjects(getInitialState('hubProjects', []));
        setNotes(getInitialState('hubNotes', [], (k, v) => (k === 'createdAt' ? new Date(v) : v)));
        setEvents(getInitialState('hubEvents', []));
        setPrefs(getInitialState('hubPrefs', { name: "User", theme: 'light', accentColor: accentColors[0], interests: ['AI development', 'React'] }));
    }, []);

    useEffect(() => {
        localStorage.setItem("hubProjects", JSON.stringify(projects));
        localStorage.setItem("hubNotes", JSON.stringify(notes));
        localStorage.setItem("hubEvents", JSON.stringify(events));
        localStorage.setItem("hubPrefs", JSON.stringify(prefs));
        document.documentElement.classList.remove('light', 'dark');
        document.documentElement.classList.add(prefs.theme);
        document.documentElement.style.setProperty('--accent-color', prefs.accentColor);
    }, [projects, notes, events, prefs]);

    const callGemini = async (systemPrompt, userPrompt) => { 
        try {
            const apiKey = ""; // Canvas will provide this
            const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;
            const payload = {
                contents: [{ parts: [{ text: userPrompt }] }],
                systemInstruction: { parts: [{ text: systemPrompt }] },
            };
            const response = await fetch(apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
            if (!response.ok) throw new Error(`API Error: ${response.statusText}`);
            const result = await response.json();
            return result.candidates?.[0]?.content?.parts?.[0]?.text || "Sorry, I couldn't generate a response.";
        } catch (error) {
            console.error("Gemini API call failed:", error);
            return "An error occurred while contacting the AI. Please check the console.";
        }
    };
    
    const fetchUpdates = useCallback(async () => {
        if (prefs.interests.length === 0) {
            setUpdatesError("Add some interests in settings to see your feed!");
            return;
        }
        setIsLoadingUpdates(true);
        setUpdates([]);
        setUpdatesError(null);
        try {
            const systemPrompt = `You are a news summarizer...`; // Full prompt
            const userQuery = `Topics: ${prefs.interests.join(', ')}`;
            const apiKey = "";
            const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-05-20:generateContent?key=${apiKey}`;
            const payload = {
                contents: [{ parts: [{ text: userQuery }] }],
                tools: [{ "google_search": {} }],
                systemInstruction: { parts: [{ text: systemPrompt }] },
                generationConfig: {
                    responseMimeType: "application/json",
                    responseSchema: {
                        type: "ARRAY",
                        items: {
                            type: "OBJECT",
                            properties: { "title": { "type": "STRING" }, "summary": { "type": "STRING" }, "uri": { "type": "STRING" } },
                            required: ["title", "summary", "uri"]
                        }
                    }
                }
            };
            const response = await fetch(apiUrl, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
            if (!response.ok) throw new Error(`API Error: ${response.status} ${response.statusText}`);
            const result = await response.json();
            const jsonText = result.candidates?.[0]?.content?.parts?.[0]?.text;
            if (jsonText) {
                setUpdates(JSON.parse(jsonText));
            } else {
                 throw new Error("No content received from API.");
            }
        } catch (error) {
            console.error("Failed to fetch updates:", error);
            setUpdatesError("Could not fetch updates. The API might be busy. Please try again later.");
        } finally {
            setIsLoadingUpdates(false);
        }
    }, [prefs.interests]);

    useEffect(() => {
        if (activeView === 'updates') fetchUpdates();
    }, [activeView, fetchUpdates]);
    
    const analyticsData = useMemo(() => {
        const last30Days = Array.from({ length: 30 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - i); return { date: d.toISOString().split('T')[0], completed: 0 }; }).reverse();
        events.forEach(event => { if (event.status === 'completed') { const dayData = last30Days.find(d => d.date === event.date); if (dayData) dayData.completed++; }});
        return last30Days.map(d => ({ name: new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), completed: d.completed }));
    }, [events]);

    const renderView = () => {
        switch (activeView) {
            case 'updates': return <UpdatesView updates={updates} isLoading={isLoadingUpdates} error={updatesError} onRefresh={fetchUpdates} />;
            case 'analytics': return <AnalyticsView data={analyticsData} />;
            case 'hub':
            default:
                return <HubView 
                    projects={projects} setProjects={setProjects}
                    notes={notes} setNotes={setNotes}
                    events={events} setEvents={setEvents}
                    filter={filter} setFilter={setFilter}
                    callGemini={callGemini}
                    setAiModalContent={(content) => setAiModalContent({...content, isOpen: true})}
                />;
        }
    };
    
    return (
        <div className="min-h-screen bg-slate-100 dark:bg-slate-900 text-slate-800 dark:text-slate-200 p-4 sm:p-6 lg:p-8 font-sans transition-colors duration-300">
            <style>{`:root { --accent-color: ${prefs.accentColor}; } .bg-accent { background-color: var(--accent-color); } .text-accent { color: var(--accent-color); } .ring-accent { ring-color: var(--accent-color); } .animate-fade-in { animation: fadeIn 0.5s ease-out; } @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }`}</style>
            <div className="max-w-7xl mx-auto">
                <header className="flex justify-between items-center mb-6">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white">Welcome back, {prefs.name}</h1>
                        <p className="text-slate-500 dark:text-slate-400">Let's make today productive.</p>
                    </div>
                    <div className="flex items-center gap-2">
                         <nav className="hidden sm:flex items-center gap-2 bg-white dark:bg-slate-800 p-1.5 rounded-full shadow-sm">
                            <Tooltip text="Productivity Hub"><NavButton Icon={Briefcase} label="Hub" isActive={activeView === 'hub'} onClick={() => setActiveView('hub')} /></Tooltip>
                            <Tooltip text="Personalized News"><NavButton Icon={Rss} label="Updates" isActive={activeView === 'updates'} onClick={() => setActiveView('updates')} /></Tooltip>
                            <Tooltip text="Your Progress"><NavButton Icon={BarChart2} label="Analytics" isActive={activeView === 'analytics'} onClick={() => setActiveView('analytics')} /></Tooltip>
                        </nav>
                        <Tooltip text="Settings">
                            <Button onClick={() => setIsSettingsOpen(true)} className="p-2.5 rounded-full bg-white dark:bg-slate-800 shadow-sm hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300">
                                <Settings className="w-5 h-5" />
                            </Button>
                        </Tooltip>
                    </div>
                </header>
                <main>
                    {renderView()}
                </main>
                <nav className="sm:hidden fixed bottom-4 left-4 right-4 flex items-center justify-around gap-2 bg-white/70 dark:bg-slate-800/70 backdrop-blur-xl p-2 rounded-full shadow-lg border border-black/5 dark:border-white/10">
                    <Tooltip text="Hub"><NavButton Icon={Briefcase} label="Hub" isActive={activeView === 'hub'} onClick={() => setActiveView('hub')} /></Tooltip>
                    <Tooltip text="Updates"><NavButton Icon={Rss} label="Updates" isActive={activeView === 'updates'} onClick={() => setActiveView('updates')} /></Tooltip>
                    <Tooltip text="Analytics"><NavButton Icon={BarChart2} label="Analytics" isActive={activeView === 'analytics'} onClick={() => setActiveView('analytics')} /></Tooltip>
                </nav>
                {isSettingsOpen && <SettingsModal prefs={prefs} setPrefs={setPrefs} onClose={() => setIsSettingsOpen(false)} />}
                {aiModalContent.isOpen && <AiModal {...aiModalContent} onClose={() => setAiModalContent({ title: '', content: '', isLoading: false, isOpen: false })} />}
            </div>
        </div>
    );
}

