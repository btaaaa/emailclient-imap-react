import React, { useState, useEffect } from 'react';
import { Mail, Paperclip, Users, Newspaper, Inbox, Search, RefreshCw, Trash2, Star, Archive, Send, Reply, Forward, MoreVertical, ChevronDown, ChevronRight, X, AlertCircle, Moon, Sun, LogOut } from 'lucide-react';

const IMAPEmailClient = () => {
  const [emails, setEmails] = useState([]);
  const [selectedEmail, setSelectedEmail] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionError, setConnectionError] = useState('');
  const [darkMode, setDarkMode] = useState(false);
  const [connectionForm, setConnectionForm] = useState({
    email: '',
    password: '',
    imapServer: 'imap.gmail.com',
    imapPort: '993'
  });
  const [expandedThreads, setExpandedThreads] = useState(new Set());
  const [showCompose, setShowCompose] = useState(false);

  // Mock email data for demonstration
  const mockEmails = [
    {
      id: 1,
      from: 'john.doe@company.com',
      fromName: 'John Doe',
      subject: 'Q4 Project Update',
      body: 'Hi team,\n\nHere\'s the latest update on our Q4 projects...',
      date: new Date('2024-11-10T10:30:00'),
      hasAttachment: true,
      attachments: ['Q4_Report.pdf', 'Budget.xlsx'],
      isStarred: true,
      isRead: false,
      threadId: 't1',
      threadCount: 3
    },
    {
      id: 2,
      from: 'jane.smith@company.com',
      fromName: 'Jane Smith',
      subject: 'Re: Q4 Project Update',
      body: 'Thanks for the update! I have some questions...',
      date: new Date('2024-11-10T11:15:00'),
      hasAttachment: false,
      attachments: [],
      isStarred: false,
      isRead: false,
      threadId: 't1',
      threadCount: 3
    },
    {
      id: 3,
      from: 'newsletter@techblog.com',
      fromName: 'Tech Blog Weekly',
      subject: 'Top 10 JavaScript Tips This Week',
      body: 'Your weekly dose of JavaScript tips...\n\nUnsubscribe from this newsletter at any time.',
      date: new Date('2024-11-09T08:00:00'),
      hasAttachment: false,
      attachments: [],
      isStarred: false,
      isRead: true,
      threadId: 't2',
      threadCount: 1
    },
    {
      id: 4,
      from: 'sarah@client.com',
      fromName: 'Sarah Johnson',
      subject: 'Invoice for Services',
      body: 'Please find attached the invoice for last month\'s services.',
      date: new Date('2024-11-09T14:20:00'),
      hasAttachment: true,
      attachments: ['Invoice_Nov2024.pdf'],
      isStarred: true,
      isRead: false,
      threadId: 't3',
      threadCount: 1
    },
    {
      id: 5,
      from: 'marketing@newsletter.com',
      fromName: 'Marketing Insider',
      subject: '50% Off - Limited Time Offer!',
      body: 'Don\'t miss this amazing deal...\n\nClick here to unsubscribe',
      date: new Date('2024-11-08T16:45:00'),
      hasAttachment: false,
      attachments: [],
      isStarred: false,
      isRead: true,
      threadId: 't4',
      threadCount: 1
    },
    {
      id: 6,
      from: 'mike@company.com',
      fromName: 'Mike Chen',
      subject: 'Team Lunch Tomorrow',
      body: 'Hey everyone, let\'s meet at the Italian place at noon tomorrow!',
      date: new Date('2024-11-08T09:30:00'),
      hasAttachment: false,
      attachments: [],
      isStarred: true,
      isRead: true,
      threadId: 't5',
      threadCount: 1
    },
    {
      id: 7,
      from: 'admin@company.com',
      fromName: 'IT Department',
      subject: 'System Maintenance Notice',
      body: 'Please note that our systems will undergo maintenance this weekend...',
      date: new Date('2024-11-07T15:00:00'),
      hasAttachment: true,
      attachments: ['Maintenance_Schedule.pdf'],
      isStarred: false,
      isRead: true,
      threadId: 't6',
      threadCount: 1
    }
  ];

  const categorizeEmail = (email) => {
    const body = email.body.toLowerCase();
    const subject = email.subject.toLowerCase();
    
    if (body.includes('unsubscribe') || body.includes('click here to unsubscribe')) {
      return 'newsletter';
    }
    if (email.hasAttachment) {
      return 'attachment';
    }
    if (email.threadCount > 1) {
      return 'threaded';
    }
    const regularContacts = ['john.doe@company.com', 'jane.smith@company.com', 'sarah@client.com', 'mike@company.com'];
    if (regularContacts.includes(email.from)) {
      return 'contact';
    }
    return 'regular';
  };

  const getFilteredEmails = () => {
    let filtered = emails;

    if (searchQuery) {
      filtered = filtered.filter(email =>
        email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        email.fromName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        email.body.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (activeCategory === 'starred') {
      filtered = filtered.filter(email => email.isStarred);
    } else if (activeCategory !== 'all') {
      filtered = filtered.filter(email => {
        const category = categorizeEmail(email);
        return category === activeCategory;
      });
    }

    return filtered;
  };

  const getThreadedEmails = () => {
    const threaded = {};
    const filtered = getFilteredEmails();
    
    filtered.forEach(email => {
      if (!threaded[email.threadId]) {
        threaded[email.threadId] = [];
      }
      threaded[email.threadId].push(email);
    });

    return Object.values(threaded).map(thread => {
      thread.sort((a, b) => b.date - a.date);
      return thread;
    }).sort((a, b) => b[0].date - a[0].date);
  };

  const toggleThread = (threadId) => {
    const newExpanded = new Set(expandedThreads);
    if (newExpanded.has(threadId)) {
      newExpanded.delete(threadId);
    } else {
      newExpanded.add(threadId);
    }
    setExpandedThreads(newExpanded);
  };

  const getCategoryCount = (category) => {
    if (category === 'all') return emails.length;
    if (category === 'starred') return emails.filter(email => email.isStarred).length;
    return emails.filter(email => categorizeEmail(email) === category).length;
  };

  const toggleStar = (emailId) => {
    setEmails(emails.map(email => 
      email.id === emailId ? { ...email, isStarred: !email.isStarred } : email
    ));
  };

  const handleConnect = async () => {
    setConnectionError('');
    setIsConnecting(true);

    // Validation
    if (!connectionForm.email || !connectionForm.password) {
      setConnectionError('Please enter both email and password');
      setIsConnecting(false);
      return;
    }

    if (!connectionForm.email.includes('@')) {
      setConnectionError('Please enter a valid email address');
      setIsConnecting(false);
      return;
    }

    if (!connectionForm.imapServer || !connectionForm.imapPort) {
      setConnectionError('Please enter IMAP server and port');
      setIsConnecting(false);
      return;
    }

    // Simulate IMAP connection
    try {
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // In a real implementation, this would connect to the IMAP server
      // For demo purposes, we're simulating a successful connection
      setEmails(mockEmails);
      setIsConnected(true);
    } catch (error) {
      setConnectionError('Failed to connect. Please check your credentials and try again.');
    } finally {
      setIsConnecting(false);
    }
  };

  const handleDisconnect = () => {
    setIsConnected(false);
    setEmails([]);
    setSelectedEmail(null);
    setConnectionForm({
      email: '',
      password: '',
      imapServer: 'imap.gmail.com',
      imapPort: '993'
    });
  };

  const formatDate = (date) => {
    const now = new Date();
    const diff = now - date;
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) {
      return date.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
    } else if (days === 1) {
      return 'Yesterday';
    } else if (days < 7) {
      return date.toLocaleDateString('en-US', { weekday: 'short' });
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  if (!isConnected) {
    return (
      <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-blue-50 to-indigo-100'} flex items-center justify-center p-4 transition-colors`}>
        <button
          onClick={() => setDarkMode(!darkMode)}
          className={`absolute top-4 right-4 p-2 rounded-lg ${darkMode ? 'bg-gray-800 text-yellow-400' : 'bg-white text-gray-700'} shadow-lg hover:scale-110 transition-transform`}
        >
          {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>

        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-xl p-8 max-w-md w-full transition-colors`}>
          <div className="flex items-center justify-center mb-6">
            <Mail className={`w-12 h-12 ${darkMode ? 'text-indigo-400' : 'text-indigo-600'}`} />
          </div>
          <h1 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'} text-center mb-2`}>IMAP Email Client</h1>
          <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'} text-center mb-6`}>Connect to your email account</p>
          
          <div className="space-y-4">
            <div>
              <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-1`}>Email Address</label>
              <input
                type="email"
                value={connectionForm.email}
                onChange={(e) => setConnectionForm({...connectionForm, email: e.target.value})}
                className={`w-full px-3 py-2 border ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900'} rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                placeholder="your.email@example.com"
                disabled={isConnecting}
              />
            </div>
            
            <div>
              <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-1`}>Password</label>
              <input
                type="password"
                value={connectionForm.password}
                onChange={(e) => setConnectionForm({...connectionForm, password: e.target.value})}
                className={`w-full px-3 py-2 border ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900'} rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                placeholder="••••••••"
                disabled={isConnecting}
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-1`}>IMAP Server</label>
                <input
                  type="text"
                  value={connectionForm.imapServer}
                  onChange={(e) => setConnectionForm({...connectionForm, imapServer: e.target.value})}
                  className={`w-full px-3 py-2 border ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900'} rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                  placeholder="imap.gmail.com"
                  disabled={isConnecting}
                />
              </div>
              
              <div>
                <label className={`block text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-1`}>Port</label>
                <input
                  type="text"
                  value={connectionForm.imapPort}
                  onChange={(e) => setConnectionForm({...connectionForm, imapPort: e.target.value})}
                  className={`w-full px-3 py-2 border ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900'} rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500`}
                  placeholder="993"
                  disabled={isConnecting}
                />
              </div>
            </div>

            {connectionError && (
              <div className={`${darkMode ? 'bg-red-900 border-red-700' : 'bg-red-50 border-red-200'} border rounded-md p-3 flex gap-2`}>
                <AlertCircle className={`w-5 h-5 ${darkMode ? 'text-red-400' : 'text-red-600'} flex-shrink-0 mt-0.5`} />
                <p className={`text-sm ${darkMode ? 'text-red-300' : 'text-red-800'}`}>
                  {connectionError}
                </p>
              </div>
            )}

            <div className={`${darkMode ? 'bg-yellow-900 border-yellow-700' : 'bg-yellow-50 border-yellow-200'} border rounded-md p-3 flex gap-2`}>
              <AlertCircle className={`w-5 h-5 ${darkMode ? 'text-yellow-400' : 'text-yellow-600'} flex-shrink-0 mt-0.5`} />
              <p className={`text-sm ${darkMode ? 'text-yellow-300' : 'text-yellow-800'}`}>
                This is a demo client. Enter any email and password to see the interface with sample emails. No actual IMAP connection is made.
              </p>
            </div>
            
            <button
              onClick={handleConnect}
              disabled={isConnecting}
              className={`w-full ${isConnecting ? 'bg-indigo-400' : 'bg-indigo-600 hover:bg-indigo-700'} text-white py-2 rounded-md transition-colors font-medium disabled:cursor-not-allowed`}
            >
              {isConnecting ? 'Connecting...' : 'Connect'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const categories = [
    { id: 'all', name: 'All Mail', icon: Inbox },
    { id: 'starred', name: 'Starred', icon: Star },
    { id: 'attachment', name: 'Attachments', icon: Paperclip },
    { id: 'threaded', name: 'Conversations', icon: Mail },
    { id: 'contact', name: 'Contacts', icon: Users },
    { id: 'newsletter', name: 'Newsletters', icon: Newspaper }
  ];

  const threadedEmails = getThreadedEmails();

  return (
    <div className={`h-screen flex flex-col ${darkMode ? 'bg-gray-900' : 'bg-gray-50'} transition-colors`}>
      {/* Header */}
      <div className={`${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-b px-6 py-4 flex items-center justify-between`}>
        <div className="flex items-center gap-3">
          <Mail className={`w-8 h-8 ${darkMode ? 'text-indigo-400' : 'text-indigo-600'}`} />
          <h1 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>Email Client</h1>
          <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>{connectionForm.email}</span>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={() => setDarkMode(!darkMode)}
            className={`p-2 ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} rounded-md transition-colors`}
          >
            {darkMode ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-gray-600" />}
          </button>
          <button className={`p-2 ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} rounded-md transition-colors`}>
            <RefreshCw className={`w-5 h-5 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`} />
          </button>
          <button 
            onClick={handleDisconnect}
            className={`p-2 ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} rounded-md transition-colors`}
            title="Disconnect"
          >
            <LogOut className={`w-5 h-5 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`} />
          </button>
          <button 
            onClick={() => setShowCompose(true)}
            className="bg-indigo-600 text-white px-4 py-2 rounded-md hover:bg-indigo-700 transition-colors flex items-center gap-2"
          >
            <Send className="w-4 h-4" />
            Compose
          </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Sidebar */}
        <div className={`w-64 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-r flex flex-col`}>
          <div className="p-4">
            <div className="relative">
              <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 ${darkMode ? 'text-gray-500' : 'text-gray-400'}`} />
              <input
                type="text"
                placeholder="Search emails..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full pl-9 pr-3 py-2 border ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900'} rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 text-sm`}
              />
            </div>
          </div>

          <nav className="flex-1 overflow-y-auto px-2">
            {categories.map(category => {
              const Icon = category.icon;
              const count = getCategoryCount(category.id);
              return (
                <button
                  key={category.id}
                  onClick={() => setActiveCategory(category.id)}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-md mb-1 transition-colors ${
                    activeCategory === category.id
                      ? darkMode ? 'bg-indigo-900 text-indigo-300' : 'bg-indigo-50 text-indigo-700'
                      : darkMode ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-5 h-5" />
                    <span className="text-sm font-medium">{category.name}</span>
                  </div>
                  <span className="text-xs font-semibold">{count}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Email List */}
        <div className={`w-96 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-r flex flex-col`}>
          <div className={`p-4 border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
            <h2 className={`font-semibold ${darkMode ? 'text-white' : 'text-gray-800'}`}>
              {categories.find(c => c.id === activeCategory)?.name}
            </h2>
          </div>

          <div className="flex-1 overflow-y-auto">
            {threadedEmails.map(thread => {
              const mainEmail = thread[0];
              const isExpanded = expandedThreads.has(mainEmail.threadId);
              const category = categorizeEmail(mainEmail);
              
              return (
                <div key={mainEmail.threadId} className={`border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                  <div
                    onClick={() => {
                      setSelectedEmail(mainEmail);
                      if (thread.length > 1) {
                        toggleThread(mainEmail.threadId);
                      }
                    }}
                    className={`p-4 cursor-pointer transition-colors ${
                      selectedEmail?.id === mainEmail.id 
                        ? darkMode ? 'bg-indigo-900' : 'bg-indigo-50' 
                        : !mainEmail.isRead 
                        ? darkMode ? 'bg-gray-750 hover:bg-gray-700' : 'bg-blue-50 hover:bg-gray-50'
                        : darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'
                    }`}
                  >
                    <div className="flex items-start gap-3">
                      {thread.length > 1 && (
                        <button 
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleThread(mainEmail.threadId);
                          }}
                          className="mt-1"
                        >
                          {isExpanded ? 
                            <ChevronDown className={`w-4 h-4 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} /> : 
                            <ChevronRight className={`w-4 h-4 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`} />
                          }
                        </button>
                      )}
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-1">
                          <span className={`text-sm ${!mainEmail.isRead ? darkMode ? 'font-semibold text-white' : 'font-semibold text-gray-900' : darkMode ? 'font-medium text-gray-300' : 'font-medium text-gray-700'}`}>
                            {mainEmail.fromName}
                          </span>
                          <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>{formatDate(mainEmail.date)}</span>
                        </div>
                        
                        <div className="flex items-center gap-2 mb-1">
                          <h3 className={`text-sm truncate ${!mainEmail.isRead ? 'font-semibold' : 'font-normal'} ${darkMode ? 'text-gray-200' : 'text-gray-800'}`}>
                            {mainEmail.subject}
                          </h3>
                          {thread.length > 1 && (
                            <span className={`text-xs ${darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-200 text-gray-700'} px-2 py-0.5 rounded-full`}>
                              {thread.length}
                            </span>
                          )}
                        </div>
                        
                        <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'} truncate`}>{mainEmail.body.split('\n')[0]}</p>
                        
                        <div className="flex items-center gap-2 mt-2">
                          {mainEmail.hasAttachment && (
                            <Paperclip className={`w-3 h-3 ${darkMode ? 'text-gray-500' : 'text-gray-500'}`} />
                          )}
                          {mainEmail.isStarred && (
                            <Star className="w-3 h-3 text-yellow-500 fill-yellow-500" />
                          )}
                          {category === 'newsletter' && (
                            <span className={`text-xs ${darkMode ? 'bg-purple-900 text-purple-300' : 'bg-purple-100 text-purple-700'} px-2 py-0.5 rounded`}>Newsletter</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                  {isExpanded && thread.slice(1).map(email => (
                    <div
                      key={email.id}
                      onClick={() => setSelectedEmail(email)}
                      className={`p-4 pl-12 cursor-pointer border-t ${darkMode ? 'border-gray-700 hover:bg-gray-700' : 'border-gray-100 hover:bg-gray-50'} ${
                        selectedEmail?.id === email.id ? darkMode ? 'bg-indigo-900' : 'bg-indigo-50' : ''
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <span className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-700'}`}>{email.fromName}</span>
                        <span className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>{formatDate(email.date)}</span>
                      </div>
                      <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'} truncate`}>{email.body.split('\n')[0]}</p>
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </div>

        {/* Email Content */}
        <div className={`flex-1 ${darkMode ? 'bg-gray-800' : 'bg-white'} flex flex-col`}>
          {selectedEmail ? (
            <>
              <div className={`p-6 border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <h2 className={`text-2xl font-semibold ${darkMode ? 'text-white' : 'text-gray-900'} mb-2`}>{selectedEmail.subject}</h2>
                    <div className={`flex items-center gap-3 text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                      <span className="font-medium">{selectedEmail.fromName}</span>
                      <span className={darkMode ? 'text-gray-600' : 'text-gray-400'}>&lt;{selectedEmail.from}&gt;</span>
                      <span className={darkMode ? 'text-gray-600' : 'text-gray-400'}>•</span>
                      <span>{selectedEmail.date.toLocaleString()}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <button 
                      onClick={() => toggleStar(selectedEmail.id)}
                      className={`p-2 ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} rounded-md transition-colors`}
                    >
                      <Star className={`w-5 h-5 ${selectedEmail.isStarred ? 'text-yellow-500 fill-yellow-500' : darkMode ? 'text-gray-400' : 'text-gray-600'}`} />
                    </button>
                    <button className={`p-2 ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} rounded-md transition-colors`}>
                      <Archive className={`w-5 h-5 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`} />
                    </button>
                    <button className={`p-2 ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} rounded-md transition-colors`}>
                      <Trash2 className={`w-5 h-5 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`} />
                    </button>
                    <button className={`p-2 ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} rounded-md transition-colors`}>
                      <MoreVertical className={`w-5 h-5 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`} />
                    </button>
                  </div>
                </div>

                {selectedEmail.hasAttachment && (
                  <div className={`${darkMode ? 'bg-gray-700' : 'bg-gray-50'} rounded-lg p-3 mb-4`}>
                    <div className={`flex items-center gap-2 text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'} mb-2`}>
                      <Paperclip className="w-4 h-4" />
                      <span className="font-medium">{selectedEmail.attachments.length} Attachment(s)</span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {selectedEmail.attachments.map((attachment, idx) => (
                        <div key={idx} className={`${darkMode ? 'bg-gray-600 border-gray-500 hover:bg-gray-550' : 'bg-white border-gray-200 hover:bg-gray-50'} border rounded px-3 py-2 text-sm cursor-pointer transition-colors`}>
                          {attachment}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  <button className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors text-sm">
                    <Reply className="w-4 h-4" />
                    Reply
                  </button>
                  <button className={`flex items-center gap-2 px-4 py-2 border ${darkMode ? 'border-gray-600 hover:bg-gray-700 text-gray-300' : 'border-gray-300 hover:bg-gray-50 text-gray-700'} rounded-md transition-colors text-sm`}>
                    <Forward className="w-4 h-4" />
                    Forward
                  </button>
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                <div className="prose max-w-none">
                  {selectedEmail.body.split('\n').map((line, idx) => (
                    <p key={idx} className={`mb-2 ${darkMode ? 'text-gray-300' : 'text-gray-800'}`}>{line}</p>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className={`flex-1 flex items-center justify-center ${darkMode ? 'text-gray-600' : 'text-gray-400'}`}>
              <div className="text-center">
                <Mail className="w-16 h-16 mx-auto mb-4 opacity-50" />
                <p className="text-lg">Select an email to read</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Compose Modal */}
      {showCompose && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-lg shadow-xl max-w-2xl w-full max-h-[80vh] flex flex-col`}>
            <div className={`flex items-center justify-between p-4 border-b ${darkMode ? 'border-gray-700' : 'border-gray-200'}`}>
              <h3 className={`text-lg font-semibold ${darkMode ? 'text-white' : 'text-gray-900'}`}>New Message</h3>
              <button onClick={() => setShowCompose(false)} className={`p-1 ${darkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} rounded`}>
                <X className={`w-5 h-5 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`} />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              <input
                type="email"
                placeholder="To"
                className={`w-full px-3 py-2 border ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900'} rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500`}
              />
              <input
                type="text"
                placeholder="Subject"
                className={`w-full px-3 py-2 border ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900'} rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500`}
              />
              <textarea
                placeholder="Message"
                rows="10"
                className={`w-full px-3 py-2 border ${darkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' : 'bg-white border-gray-300 text-gray-900'} rounded-md focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none`}
              />
            </div>
            
            <div className={`p-4 border-t ${darkMode ? 'border-gray-700' : 'border-gray-200'} flex justify-between items-center`}>
              <button className={`flex items-center gap-2 px-3 py-2 text-sm border ${darkMode ? 'border-gray-600 hover:bg-gray-700 text-gray-300' : 'border-gray-300 hover:bg-gray-50 text-gray-700'} rounded-md transition-colors`}>
                <Paperclip className="w-4 h-4" />
                Attach
              </button>
              <div className="flex gap-2">
                <button onClick={() => setShowCompose(false)} className={`px-4 py-2 text-sm border ${darkMode ? 'border-gray-600 hover:bg-gray-700 text-gray-300' : 'border-gray-300 hover:bg-gray-50 text-gray-700'} rounded-md transition-colors`}>
                  Cancel
                </button>
                <button className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-md hover:bg-indigo-700 transition-colors">
                  Send
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IMAPEmailClient;
