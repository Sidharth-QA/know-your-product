import { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { MessageSquare } from 'lucide-react';
import Header from '@/components/Header';
import ProductSummary from '@/components/ProductSummary';
import UploadCard from '@/components/UploadCard';
import ChatPanel from '@/components/ChatPanel';

type AppState = 'idle' | 'uploading' | 'processing' | 'ready';

interface UploadedFile {
  id: string;
  name: string;
  type: 'doc' | 'image' | 'link';
  size?: string;
}

interface Message {
  id: string;
  content: string;
  sender: 'ai' | 'user';
  timestamp: Date;
}

const MOCK_SUMMARY = `This product is an AI-powered document analysis tool designed to help product managers and teams quickly understand complex product requirements. Key features include:

• **Smart Document Parsing**: Automatically extracts key information from PRDs, design files, and screenshots
• **Contextual AI Chat**: Ask questions about your product documents and get instant, relevant answers
• **Multi-format Support**: Accepts PDFs, Word documents, Figma links, and image files
• **Real-time Collaboration**: Share summaries and insights with your team instantly

The target audience includes product managers, UX designers, and development teams who need to quickly onboard to new projects or understand existing product documentation.`;

const MOCK_AI_RESPONSES = [
  "Based on the documents you've uploaded, the main user persona appears to be product managers who need quick access to product information without reading through lengthy documentation.",
  "The key value proposition is reducing the time spent understanding product requirements by up to 60%, allowing teams to focus on building rather than reading.",
  "I've identified several key metrics mentioned in your PRD: user engagement rate, time-to-insight, and document processing accuracy. Would you like me to elaborate on any of these?",
  "The competitive landscape shows similar tools focusing on documentation, but this product differentiates through its AI-powered chat interface and multi-format support.",
];

const Index = () => {
  const [appState, setAppState] = useState<AppState>('idle');
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [summary, setSummary] = useState<string | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Check for mobile
  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 1024);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Simulate upload and processing
  const handleUpload = useCallback(() => {
    if (appState === 'uploading' || appState === 'processing') return;

    setAppState('uploading');
    setUploadProgress(0);

    // Simulate upload progress
    const uploadInterval = setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 100) {
          clearInterval(uploadInterval);
          return 100;
        }
        return prev + Math.random() * 15;
      });
    }, 200);

    // Complete upload after 2 seconds
    setTimeout(() => {
      clearInterval(uploadInterval);
      setUploadProgress(100);
      
      // Add mock files
      const mockFiles: UploadedFile[] = [
        { id: '1', name: 'Product_Requirements.pdf', type: 'doc', size: '2.4 MB' },
        { id: '2', name: 'UI_Mockups.png', type: 'image', size: '1.8 MB' },
        { id: '3', name: 'figma.com/design/xyz', type: 'link' },
      ];
      setUploadedFiles(mockFiles);
      
      // Start processing
      setAppState('processing');
      
      // Complete processing after 3 seconds
      setTimeout(() => {
        setSummary(MOCK_SUMMARY);
        setAppState('ready');
        
        // Add initial AI message
        setMessages([{
          id: Date.now().toString(),
          content: "I've analyzed your product documents. I can see this is a documentation analysis tool aimed at product teams. What would you like to know about it?",
          sender: 'ai',
          timestamp: new Date(),
        }]);
      }, 3000);
    }, 2000);
  }, [appState]);

  const handleRemoveFile = (id: string) => {
    setUploadedFiles((prev) => prev.filter((f) => f.id !== id));
  };

  const handleSendMessage = (content: string) => {
    // Add user message
    const userMessage: Message = {
      id: Date.now().toString(),
      content,
      sender: 'user',
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMessage]);

    // Simulate AI response
    setTimeout(() => {
      const aiResponse: Message = {
        id: (Date.now() + 1).toString(),
        content: MOCK_AI_RESPONSES[Math.floor(Math.random() * MOCK_AI_RESPONSES.length)],
        sender: 'ai',
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, aiResponse]);
    }, 1000);
  };

  return (
    <div className="min-h-screen bg-background">
      <Header />
      
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        <div className="lg:grid lg:grid-cols-5 lg:gap-6">
          {/* Main Content - Left Side */}
          <div className="space-y-6 lg:col-span-3">
            <ProductSummary
              isProcessing={appState === 'processing'}
              isReady={appState === 'ready'}
              summary={summary}
            />
            
            <UploadCard
              uploadProgress={Math.min(uploadProgress, 100)}
              isUploading={appState === 'uploading'}
              onUpload={handleUpload}
              uploadedFiles={uploadedFiles}
              onRemoveFile={handleRemoveFile}
            />
          </div>

          {/* Chat Panel - Right Side (Desktop) */}
          <div className="hidden lg:col-span-2 lg:block">
            <ChatPanel
              messages={messages}
              onSendMessage={handleSendMessage}
              isOpen={true}
              onClose={() => {}}
              isMobile={false}
            />
          </div>
        </div>
      </main>

      {/* Mobile Chat FAB */}
      {isMobile && (
        <motion.button
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.5 }}
          onClick={() => setIsChatOpen(true)}
          className="btn-primary-gradient fixed bottom-6 right-6 z-30 flex h-14 w-14 items-center justify-center rounded-full shadow-elevated"
          aria-label="Open chat"
        >
          <MessageSquare className="h-6 w-6" />
          {messages.length > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 w-5 items-center justify-center rounded-full bg-destructive text-xs font-medium text-destructive-foreground">
              {messages.length}
            </span>
          )}
        </motion.button>
      )}

      {/* Mobile Chat Panel */}
      {isMobile && (
        <ChatPanel
          messages={messages}
          onSendMessage={handleSendMessage}
          isOpen={isChatOpen}
          onClose={() => setIsChatOpen(false)}
          isMobile={true}
        />
      )}
    </div>
  );
};

export default Index;