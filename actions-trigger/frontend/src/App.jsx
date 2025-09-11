import React, { useState, useEffect, useRef, useMemo } from 'react';

const API_BASE_URL = 'http://127.0.0.1:8000';

// Improved SelectField with better styling
const SelectField = ({ id, label, value, onChange, options, disabled = false, defaultOption, isLoading = false }) => (
  <div className="relative">
    <label htmlFor={id} className="block text-sm font-medium text-gray-300 mb-1">{label}</label>
    <div className="relative">
      <select 
        id={id} 
        value={value} 
        onChange={onChange} 
        disabled={disabled || isLoading}
        className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-lg text-white disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors duration-200 appearance-none"
      >
        <option value="">{isLoading ? "Loading..." : defaultOption}</option>
        {options.map(option => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
      {isLoading && (
        <div className="absolute right-3 top-1/2 transform -translate-y-1/2">
          <svg className="animate-spin h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
        </div>
      )}
    </div>
  </div>
);

// Enhanced ActionButton with more visual feedback
const ActionButton = ({ onClick, disabled, children, isLoading, variant = 'primary' }) => {
  const baseClasses = "w-full flex justify-center items-center px-4 py-3 font-semibold rounded-lg focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-800 transition-all duration-200";
  const variantClasses = {
    primary: "bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 focus:ring-blue-500 text-white",
    secondary: "bg-gray-600 hover:bg-gray-700 disabled:bg-gray-500 focus:ring-gray-500 text-white",
    danger: "bg-red-600 hover:bg-red-700 disabled:bg-gray-500 focus:ring-red-500 text-white"
  };
  
  return (
    <button 
      onClick={onClick} 
      disabled={disabled || isLoading}
      className={`${baseClasses} ${variantClasses[variant]}`}
    >
      {isLoading ? (
        <>
          <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          Processing...
        </>
      ) : children}
    </button>
  );
};

// Status indicator component
const StatusIndicator = ({ type, message }) => {
  if (!message) return null;
  
  const styles = {
    success: "bg-green-800/30 border-green-600 text-green-300",
    error: "bg-red-800/30 border-red-600 text-red-300",
    info: "bg-blue-800/30 border-blue-600 text-blue-300",
    warning: "bg-yellow-800/30 border-yellow-600 text-yellow-300"
  };
  
  return (
    <div className={`p-4 rounded-lg border ${styles[type] || styles.info} flex items-start`}>
      <svg className="h-5 w-5 mr-3 mt-0.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
        {type === 'success' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />}
        {type === 'error' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />}
        {type === 'warning' && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />}
        {!['success', 'error', 'warning'].includes(type) && <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />}
      </svg>
      <span>{message}</span>
    </div>
  );
};

// Enhanced ANSI to HTML converter with more color support
const ansiToHtml = (text) => {
  const ansiRegex = /[\u001b\u009b][[()#;?]*(?:[0-9]{1,4}(?:;[0-9]{0,4})*)?[0-9A-ORZcf-nqry=><]/g;
  
  const colorMap = {
    '0': '', // reset
    '1': 'font-bold', // bold
    '3': 'italic', // italic
    '4': 'underline', // underline
    '30': 'text-black', // black
    '31': 'text-red-400', // red
    '32': 'text-green-400', // green
    '33': 'text-yellow-400', // yellow
    '34': 'text-blue-400', // blue
    '35': 'text-purple-400', // magenta
    '36': 'text-cyan-400', // cyan
    '37': 'text-white', // white
    '90': 'text-gray-400', // bright black (gray)
    '91': 'text-red-300', // bright red
    '92': 'text-green-300', // bright green
    '93': 'text-yellow-300', // bright yellow
    '94': 'text-blue-300', // bright blue
    '95': 'text-purple-300', // bright magenta
    '96': 'text-cyan-300', // bright cyan
    '97': 'text-gray-200', // bright white
  };

  const bgColorMap = {
    '40': 'bg-black', // bg black
    '41': 'bg-red-900', // bg red
    '42': 'bg-green-900', // bg green
    '43': 'bg-yellow-900', // bg yellow
    '44': 'bg-blue-900', // bg blue
    '45': 'bg-purple-900', // bg magenta
    '46': 'bg-cyan-900', // bg cyan
    '47': 'bg-gray-700', // bg white
  };

  let openSpans = 0;
  let currentClasses = [];
  
  const html = text.replace(ansiRegex, (match) => {
    if (match === '\u001b[0m') {
      if (openSpans > 0) {
        openSpans--;
        return '</span>';
      }
      return '';
    }
    
    const codeMatch = match.match(/\[(\d+)(?:;(\d+))?m/);
    if (codeMatch) {
      const code1 = codeMatch[1];
      const code2 = codeMatch[2];
      
      let closingTags = '';
      if (openSpans > 0) {
        closingTags = '</span>'.repeat(openSpans);
        openSpans = 0;
        currentClasses = [];
      }
      
      const newClasses = [];
      
      // Handle text styles and colors
      if (colorMap[code1]) {
        newClasses.push(colorMap[code1]);
      }
      
      // Handle background colors
      if (bgColorMap[code1]) {
        newClasses.push(bgColorMap[code1]);
      }
      
      // Handle two-code sequences (like bright colors)
      if (code2 && colorMap[code2]) {
        newClasses.push(colorMap[code2]);
      }
      
      if (newClasses.length > 0) {
        openSpans = 1;
        currentClasses = newClasses;
        return `${closingTags}<span class="${newClasses.join(' ')}">`;
      }
    }
    
    return '';
  });

  return html + '</span>'.repeat(openSpans);
};

// Enhanced LogLine component with better parsing
const LogLine = React.memo(({ line, number }) => {
  const parsedLine = useMemo(() => {
    // Remove the raw `data:` prefix if it exists
    const cleanData = line.startsWith('data: ') ? line.substring(5) : line;
    
    // Handle custom status and error messages
    if (cleanData.startsWith('[STATUS]')) return { type: 'status', content: cleanData.substring(9) };
    if (cleanData.startsWith('[ERROR]')) return { type: 'error', content: cleanData.substring(8) };
    if (cleanData.startsWith('--- [STATUS]')) return { type: 'success', content: cleanData.substring(5) };
    if (cleanData.startsWith('--- [ERROR]')) return { type: 'error', content: cleanData.substring(5) };

    // Handle standard log lines from GitHub
    const timestampMatch = cleanData.match(/^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d+Z)\s*/);
    let content = cleanData;
    let timestamp = '';
    
    if (timestampMatch) {
      timestamp = timestampMatch[1];
      content = cleanData.substring(timestampMatch[0].length);
    }
    
    const htmlContent = ansiToHtml(content);
    return { type: 'log', content: htmlContent, timestamp };
  }, [line]);

  const icons = {
    status: <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 inline-block mr-2 text-blue-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
    error: <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 inline-block mr-2 text-red-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
    success: <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 inline-block mr-2 text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>,
    log: <svg xmlns="http://www.w3.org/2000/svg" className="h-3 w-3 inline-block mr-2 text-gray-500 opacity-70" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
  };

  const styles = {
    log: 'text-gray-300 hover:bg-gray-800/50 px-2 py-1 rounded',
    status: 'text-blue-300 bg-blue-900/20 px-2 py-1 rounded',
    error: 'text-red-300 bg-red-900/20 px-2 py-1 rounded',
    success: 'text-green-300 bg-green-900/20 px-2 py-1 rounded font-medium'
  };

  return (
    <div className={`flex ${styles[parsedLine.type]} group`}>
      <div className="w-10 flex-shrink-0 text-right pr-3 text-gray-500 text-xs select-none group-hover:text-gray-400">
        {number}
      </div>
      <div className="flex-1 overflow-hidden">
        {icons[parsedLine.type]}
        {parsedLine.timestamp && (
          <span className="text-gray-500 text-xs mr-2">{parsedLine.timestamp}</span>
        )}
        <span dangerouslySetInnerHTML={{ __html: parsedLine.content }} />
      </div>
    </div>
  );
});

// Enhanced LogViewer with search and filtering capabilities
const LogViewer = ({ logs, onClose, runId }) => {
  const logContainerRef = useRef(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLevel, setFilterLevel] = useState('all');
  
  useEffect(() => {
    if (logContainerRef.current) {
      logContainerRef.current.scrollTop = logContainerRef.current.scrollHeight;
    }
  }, [logs]);

  const filteredLogs = useMemo(() => {
    if (!searchTerm && filterLevel === 'all') return logs;
    
    return logs.filter(line => {
      const cleanLine = line.startsWith('data: ') ? line.substring(5) : line;
      
      // Apply level filter
      if (filterLevel !== 'all') {
        if (filterLevel === 'error' && !cleanLine.toLowerCase().includes('error') && !cleanLine.includes('[ERROR]')) {
          return false;
        }
        if (filterLevel === 'warning' && !cleanLine.toLowerCase().includes('warning')) {
          return false;
        }
        if (filterLevel === 'info' && !cleanLine.toLowerCase().includes('info') && !cleanLine.includes('[STATUS]')) {
          return false;
        }
      }
      
      // Apply search filter
      if (searchTerm) {
        return cleanLine.toLowerCase().includes(searchTerm.toLowerCase());
      }
      
      return true;
    });
  }, [logs, searchTerm, filterLevel]);

  const structuredLogs = useMemo(() => {
    const result = [];
    let currentGroup = null;
    let groupIndex = 0;

    for (const line of filteredLogs) {
      const cleanLine = line.startsWith('data: ') ? line.substring(5) : line;
      if (cleanLine.startsWith('##[group]')) {
        if (currentGroup) result.push(currentGroup);
        currentGroup = { 
          title: cleanLine.replace('##[group]', '').trim(), 
          lines: [],
          id: groupIndex++
        };
      } else if (cleanLine.startsWith('##[endgroup]')) {
        if (currentGroup) { 
          result.push(currentGroup); 
          currentGroup = null; 
        }
      } else if (currentGroup) {
        currentGroup.lines.push(line);
      } else {
        result.push({ type: 'line', content: line, id: groupIndex++ });
      }
    }
    if (currentGroup) result.push(currentGroup);
    return result;
  }, [filteredLogs]);

  const downloadLogs = () => {
    const element = document.createElement("a");
    const file = new Blob([logs.join('\n')], {type: 'text/plain'});
    element.href = URL.createObjectURL(file);
    element.download = `github-actions-logs-${runId || 'run'}.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  const copyLogs = async () => {
    try {
      await navigator.clipboard.writeText(logs.join('\n'));
      // You could add a toast notification here for better UX
      alert('Logs copied to clipboard!');
    } catch (err) {
      console.error('Failed to copy logs: ', err);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold text-white">Workflow Execution Logs</h2>
        <div className="flex space-x-2">
          <button 
            onClick={downloadLogs}
            className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-md text-sm flex items-center"
          >
            <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            Download
          </button>
          <button 
            onClick={copyLogs}
            className="px-3 py-1.5 bg-gray-700 hover:bg-gray-600 rounded-md text-sm flex items-center"
          >
            <svg className="h-4 w-4 mr-1" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3" />
            </svg>
            Copy
          </button>
        </div>
      </div>
      
      <div className="flex space-x-2 items-center bg-gray-800 p-2 rounded-lg">
        <div className="relative flex-1">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            placeholder="Search logs..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10 pr-4 py-2 w-full bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
        </div>
        
        <select 
          value={filterLevel} 
          onChange={(e) => setFilterLevel(e.target.value)}
          className="px-3 py-2 bg-gray-700 border border-gray-600 rounded-md text-white focus:outline-none focus:ring-2 focus:ring-blue-500"
        >
          <option value="all">All Levels</option>
          <option value="error">Errors Only</option>
          <option value="warning">Warnings</option>
          <option value="info">Info</option>
        </select>
        
        <button 
          onClick={() => {
            setSearchTerm('');
            setFilterLevel('all');
          }}
          className="px-3 py-2 bg-gray-700 hover:bg-gray-600 rounded-md text-sm"
        >
          Clear
        </button>
      </div>
      
      <div ref={logContainerRef} className="w-full h-96 bg-gray-900 text-white font-mono text-sm p-4 rounded-lg overflow-y-auto border border-gray-700">
        {structuredLogs.length === 0 ? (
          <div className="text-center text-gray-500 py-8">
            No logs found matching your criteria
          </div>
        ) : (
          structuredLogs.map((item, index) => item.type === 'line' ? (
            <LogLine key={item.id} line={item.content} number={index + 1} />
          ) : (
            <details key={item.id} className="my-2 bg-gray-800 rounded-lg overflow-hidden">
              <summary className="cursor-pointer font-medium p-3 hover:bg-gray-700 flex items-center">
                <svg className="h-4 w-4 mr-2 text-cyan-400 transition-transform duration-200" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
                {item.title}
              </summary>
              <div className="p-3 pl-8 border-l-2 border-cyan-500 bg-gray-900/50">
                {item.lines.map((line, subIndex) => (
                  <LogLine key={subIndex} line={line} number={subIndex + 1} />
                ))}
              </div>
            </details>
          ))
        )}
      </div>
      
      <div className="flex space-x-3">
        <ActionButton onClick={onClose} variant="secondary">
          Close Logs
        </ActionButton>
        <ActionButton onClick={() => logContainerRef.current?.scrollTo({ top: logContainerRef.current.scrollHeight, behavior: 'smooth' })} variant="primary">
          Scroll to Bottom
        </ActionButton>
      </div>
    </div>
  );
};

// Progress indicator component
const ProgressIndicator = ({ current, total, labels }) => {
  return (
    <div className="mb-6">
      <div className="flex justify-between mb-2">
        {labels.map((label, index) => (
          <div 
            key={index} 
            className={`text-sm ${index < current ? 'text-blue-400' : index === current ? 'text-white' : 'text-gray-500'}`}
          >
            {label}
          </div>
        ))}
      </div>
      <div className="w-full bg-gray-700 rounded-full h-2.5">
        <div 
          className="bg-blue-600 h-2.5 rounded-full transition-all duration-500" 
          style={{ width: `${(current / (total - 1)) * 100}%` }}
        ></div>
      </div>
    </div>
  );
};

// --- Main App Component ---
function App() {
  const [repositories, setRepositories] = useState([]);
  const [selectedRepo, setSelectedRepo] = useState("");
  const [branches, setBranches] = useState([]);
  const [selectedBranch, setSelectedBranch] = useState('');
  const [workflows, setWorkflows] = useState([]);
  const [selectedWorkflow, setSelectedWorkflow] = useState('');
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState('');
  const [isLoading, setIsLoading] = useState({ 
    repo: false, 
    branch: false, 
    workflow: false, 
    job: false, 
    trigger: false 
  });
  const [status, setStatus] = useState({ message: '', type: '' });
  const [logs, setLogs] = useState([]);
  const [runId, setRunId] = useState(null);
  const [currentStep, setCurrentStep] = useState(0);

  const streamCleanlyClosed = useRef(false);

  const resetSelections = (level) => {
    if (level <= 1) { setBranches([]); setSelectedBranch(''); }
    if (level <= 2) { setWorkflows([]); setSelectedWorkflow(''); }
    if (level <= 3) { setJobs([]); setSelectedJob(''); }
    setCurrentStep(level);
  };

  useEffect(() => {
    setIsLoading(prev => ({ ...prev, repo: true }));
    fetch(`${API_BASE_URL}/api/repositories`)
      .then(res => res.ok ? res.json() : Promise.reject(new Error('Failed to fetch repositories.')))
      .then(data => setRepositories(data.repositories))
      .catch(error => setStatus({ message: error.message, type: 'error' }))
      .finally(() => setIsLoading(prev => ({ ...prev, repo: false })));
  }, []);

  useEffect(() => {
    if (!selectedRepo) { resetSelections(0); return; }
    const [owner, repo] = selectedRepo.split('/');
    resetSelections(1);
    setIsLoading(prev => ({ ...prev, branch: true }));
    fetch(`${API_BASE_URL}/api/branches`, { 
      method: 'POST', 
      headers: { 'Content-Type': 'application/json' }, 
      body: JSON.stringify({ owner, repo }) 
    })
      .then(res => res.json())
      .then(data => setBranches(data.branches.map(b => ({ value: b, label: b }))))
      .finally(() => setIsLoading(prev => ({ ...prev, branch: false })));
  }, [selectedRepo]);

  useEffect(() => {
    if (!selectedBranch) { resetSelections(1); return; }
    const [owner, repo] = selectedRepo.split('/');
    resetSelections(2);
    setIsLoading(prev => ({ ...prev, workflow: true }));
    fetch(`${API_BASE_URL}/api/workflows`, { 
      method: 'POST', 
      headers: { 'Content-Type': 'application/json' }, 
      body: JSON.stringify({ owner, repo, branch: selectedBranch }) 
    })
      .then(res => res.json())
      .then(data => setWorkflows(data.workflows.map(wf => ({ value: wf.name, label: wf.name, path: wf.path }))))
      .finally(() => setIsLoading(prev => ({ ...prev, workflow: false })));
  }, [selectedBranch]);

  useEffect(() => {
    if (!selectedWorkflow) { resetSelections(2); return; }
    const [owner, repo] = selectedRepo.split('/');
    const workflow = workflows.find(w => w.value === selectedWorkflow);
    if (!workflow) return;
    resetSelections(3);
    setIsLoading(prev => ({ ...prev, job: true }));
    fetch(`${API_BASE_URL}/api/jobs`, { 
      method: 'POST', 
      headers: { 'Content-Type': 'application/json' }, 
      body: JSON.stringify({ owner, repo, branch: selectedBranch, workflow_path: workflow.path }) 
    })
      .then(res => res.json())
      .then(data => {
        setJobs(data.jobs.map(j => ({ value: j, label: j })));
        if (data.jobs.length === 0) {
          setStatus({ message: 'This workflow cannot be triggered manually.', type: 'error' });
        } else {
          setStatus({ message: '', type: '' });
        }
      })
      .finally(() => setIsLoading(prev => ({ ...prev, job: false })));
  }, [selectedWorkflow]);

  useEffect(() => {
    if (!runId || !selectedRepo) return;
    
    setLogs([]);
    streamCleanlyClosed.current = false;
    const [owner, repo] = selectedRepo.split('/');
    const eventSource = new EventSource(`${API_BASE_URL}/api/logs/${owner}/${repo}/${runId}`);
    
    eventSource.onmessage = (event) => {
      if (event.data === '[STREAM_END]') {
        streamCleanlyClosed.current = true;
        setLogs(prev => [...prev, '--- [STATUS] Log stream finished. ---']);
        eventSource.close();
      } else {
        setLogs(prev => [...prev, event.data]);
      }
    };

    eventSource.onerror = () => {
      if (!streamCleanlyClosed.current) {
        setLogs(prev => [...prev, '--- [ERROR] Connection to log stream failed unexpectedly. ---']);
      }
      eventSource.close();
    };

    return () => { eventSource.close(); };
  }, [runId, selectedRepo]);

  const handleTrigger = async () => {
    setIsLoading(prev => ({ ...prev, trigger: true }));
    const [owner, repo] = selectedRepo.split('/');
    try {
      const response = await fetch(`${API_BASE_URL}/api/trigger`, { 
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify({ owner, repo, branch: selectedBranch, workflow_id: selectedWorkflow }) 
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail);
      setRunId(data.run_id);
      setStatus({ message: 'Workflow triggered successfully!', type: 'success' });
    } catch (error) {
      setStatus({ message: `Error: ${error.message}`, type: 'error' });
    } finally {
      setIsLoading(prev => ({ ...prev, trigger: false }));
    }
  };

  const progressLabels = ['Repository', 'Branch', 'Workflow', 'Job', 'Trigger'];
  
  return (
    <div className="bg-gray-800 text-white min-h-screen font-sans flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
            GitHub Actions Trigger
          </h1>
          <p className="text-gray-400 mt-2">Select a repository, branch, workflow and job to trigger</p>
        </header>
        
        <main className="bg-gray-900 p-8 rounded-xl shadow-2xl space-y-6 border border-gray-700">
          {runId ? (
            <LogViewer logs={logs} onClose={() => setRunId(null)} runId={runId} />
          ) : (
            <>
              <ProgressIndicator 
                current={currentStep} 
                total={5} 
                labels={progressLabels} 
              />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <SelectField 
                  id="repo" 
                  label="1. Select Repository" 
                  value={selectedRepo} 
                  onChange={e => setSelectedRepo(e.target.value)} 
                  options={repositories.map(r => ({ value: `${r.owner}/${r.name}`, label: `${r.owner}/${r.name}` }))} 
                  disabled={isLoading.repo} 
                  isLoading={isLoading.repo}
                  defaultOption={isLoading.repo ? "Loading Repositories..." : "-- Select a Repository --"} 
                />
                
                <SelectField 
                  id="branch" 
                  label="2. Select Branch" 
                  value={selectedBranch} 
                  onChange={e => setSelectedBranch(e.target.value)} 
                  options={branches} 
                  disabled={!selectedRepo || isLoading.branch} 
                  isLoading={isLoading.branch}
                  defaultOption={!selectedRepo ? "-- Select a Repository First --" : isLoading.branch ? "Loading Branches..." : "-- Select a Branch --"} 
                />
                
                <SelectField 
                  id="workflow" 
                  label="3. Select Workflow" 
                  value={selectedWorkflow} 
                  onChange={e => setSelectedWorkflow(e.target.value)} 
                  options={workflows} 
                  disabled={!selectedBranch || isLoading.workflow} 
                  isLoading={isLoading.workflow}
                  defaultOption={!selectedBranch ? "-- Select a Branch First --" : isLoading.workflow ? "Loading Workflows..." : "-- Select a Workflow --"} 
                />
                
                <SelectField 
                  id="job" 
                  label="4. Available Jobs" 
                  value={selectedJob} 
                  onChange={e => setSelectedJob(e.target.value)} 
                  options={jobs} 
                  disabled={!selectedWorkflow || isLoading.job} 
                  isLoading={isLoading.job}
                  defaultOption={!selectedWorkflow ? "-- Select a Workflow First --" : isLoading.job ? "Loading Jobs..." : "-- Select a Job --"} 
                />
              </div>
              
              {status.message && (
                <StatusIndicator type={status.type} message={status.message} />
              )}
              
              <ActionButton 
                onClick={handleTrigger} 
                disabled={!selectedJob} 
                isLoading={isLoading.trigger}
                variant={selectedJob ? "primary" : "secondary"}
              >
                {selectedJob ? `Trigger Workflow: ${selectedJob}` : 'Select a Job to Continue'}
              </ActionButton>
            </>
          )}
        </main>
        
        <footer className="text-center mt-8 text-gray-500 text-sm">
          <p>GitHub Actions Trigger UI • Built with React</p>
        </footer>
      </div>
    </div>
  );
}

export default App;