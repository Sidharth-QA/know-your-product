import { motion, AnimatePresence } from 'framer-motion';
import { Copy, Check, FileText, Sparkles } from 'lucide-react';
import { useState } from 'react';

interface ProductSummaryProps {
  isProcessing: boolean;
  isReady: boolean;
  summary: string | null;
}

const SkeletonLine = ({ width }: { width: string }) => (
  <div className={`skeleton-shimmer h-4 ${width}`} />
);

const ProductSummary = ({ isProcessing, isReady, summary }: ProductSummaryProps) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    if (summary) {
      navigator.clipboard.writeText(summary);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.1 }}
      className="card-elevated p-6"
    >
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-md bg-primary/10">
            <FileText className="h-4 w-4 text-primary" />
          </div>
          <h2 className="text-lg font-semibold text-foreground">Product Summary</h2>
        </div>
        
        <AnimatePresence mode="wait">
          {isReady && summary && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              onClick={handleCopy}
              className="flex items-center gap-1.5 rounded-md bg-secondary px-3 py-1.5 text-sm font-medium text-secondary-foreground transition-colors hover:bg-secondary/80"
              aria-label={copied ? 'Copied' : 'Copy summary'}
            >
              {copied ? (
                <>
                  <Check className="h-3.5 w-3.5" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="h-3.5 w-3.5" />
                  <span>Copy</span>
                </>
              )}
            </motion.button>
          )}
        </AnimatePresence>
      </div>

      <AnimatePresence mode="wait">
        {!isProcessing && !isReady && (
          <motion.div
            key="idle"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="flex flex-col items-center justify-center py-12 text-center"
          >
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-muted">
              <Sparkles className="h-8 w-8 text-muted-foreground" />
            </div>
            <p className="text-muted-foreground">
              Upload your product documents to generate an AI summary
            </p>
          </motion.div>
        )}

        {isProcessing && (
          <motion.div
            key="processing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="space-y-3"
          >
            <div className="mb-2 flex items-center gap-2">
              <div className="h-2 w-2 animate-pulse-soft rounded-full bg-primary" />
              <span className="text-sm text-muted-foreground">Analyzing documents...</span>
            </div>
            <SkeletonLine width="w-full" />
            <SkeletonLine width="w-11/12" />
            <SkeletonLine width="w-4/5" />
            <SkeletonLine width="w-full" />
            <SkeletonLine width="w-3/4" />
            <SkeletonLine width="w-5/6" />
          </motion.div>
        )}

        {isReady && summary && (
          <motion.div
            key="ready"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="prose prose-sm max-w-none"
          >
            <p className="leading-relaxed text-foreground">{summary}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default ProductSummary;