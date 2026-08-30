import React, { useRef, useState } from 'react';
import { Upload, FileText, Trash2, RefreshCw, CheckCircle, AlertTriangle } from 'lucide-react';
import { supabase } from '../../lib/supabaseClient';
import { useAuth } from '../../contexts/AuthContext';

interface FileUploaderProps {
  onUploadSuccess: (fileUrl: string, fileName: string, fileContent: string) => void;
  onClear: () => void;
  acceptTypes?: string[];
  maxSizeMB?: number;
}

export const FileUploader: React.FC<FileUploaderProps> = ({
  onUploadSuccess,
  onClear,
  acceptTypes = ['.pdf', '.doc', '.docx'],
  maxSizeMB = 5,
}) => {
  const { user } = useAuth();
  const [dragActive, setDragActive] = useState(false);
  const [status, setStatus] = useState<'idle' | 'uploading' | 'processing' | 'success' | 'error'>('idle');
  const [progress, setProgress] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [fileDetails, setFileDetails] = useState<{ name: string; size: string } | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const validateFile = (file: File): boolean => {
    const fileExtension = '.' + file.name.split('.').pop()?.toLowerCase();
    
    // Validate type
    if (!acceptTypes.includes(fileExtension)) {
      setErrorMsg(`Invalid file type. Allowed formats: ${acceptTypes.join(', ')}`);
      setStatus('error');
      return false;
    }

    // Validate size
    const fileSizeMB = file.size / (1024 * 1024);
    if (fileSizeMB > maxSizeMB) {
      setErrorMsg(`File too large. Maximum size is ${maxSizeMB}MB.`);
      setStatus('error');
      return false;
    }

    return true;
  };

  const handleFile = async (file: File) => {
    if (!validateFile(file)) return;

    setStatus('uploading');
    setProgress(10);
    setFileDetails({ name: file.name, size: formatFileSize(file.size) });

    try {
      // Simulate upload progress
      const progressInterval = setInterval(() => {
        setProgress((prev) => {
          if (prev >= 80) {
            clearInterval(progressInterval);
            return 80;
          }
          return prev + 15;
        });
      }, 100);

      // Attempt Supabase Upload if user is logged in
      let fileUrl = '';
      if (user) {
        const fileExt = file.name.split('.').pop();
        const fileName = `${user.id}/${Date.now()}.${fileExt}`;
        
        const { data, error } = await supabase.storage
          .from('resumes')
          .upload(fileName, file, {
            cacheControl: '3600',
            upsert: true
          });

        if (error) {
          console.warn('Supabase storage upload failed or bucket not ready, using local simulation:', error.message);
          // Don't crash, simulate local storage url
          fileUrl = `mock_storage://${fileName}`;
        } else {
          const { data: publicData } = supabase.storage
            .from('resumes')
            .getPublicUrl(fileName);
          fileUrl = publicData.publicUrl;
        }
      } else {
        fileUrl = `mock_storage://anonymous/${file.name}`;
      }

      clearInterval(progressInterval);
      setProgress(90);
      
      // Shift to processing state (extracting text simulation)
      setStatus('processing');
      await new Promise(resolve => setTimeout(resolve, 800)); // Simulate processing

      setProgress(100);
      setStatus('success');

      // Mock parsed text extraction. In real implementation, this would call PDF parsers or groq parse endpoint.
      const simulatedCVText = `Alex Johnson\nSoftware Engineer\nEmail: alex@example.com\nSkills: React, TypeScript, Node.js, SQL, Tailwind CSS, Redux, Git.\nExperience:\nFrontend Developer at CloudCore (2 years).\nBuilt responsive web dashboards.`;
      
      onUploadSuccess(fileUrl, file.name, simulatedCVText);

    } catch (err: any) {
      console.error('File upload exception:', err);
      setErrorMsg(err.message || 'An unexpected error occurred during upload.');
      setStatus('error');
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const clearFile = () => {
    setStatus('idle');
    setProgress(0);
    setFileDetails(null);
    setErrorMsg('');
    if (fileInputRef.current) fileInputRef.current.value = '';
    onClear();
  };

  return (
    <div className="w-full">
      {status === 'idle' && (
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={triggerFileInput}
          className={`flex flex-col items-center justify-center border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-200 ${
            dragActive 
              ? 'border-primary bg-primary/5 scale-[0.99]' 
              : 'border-outline-variant hover:border-primary/50 hover:bg-surface-low'
          }`}
        >
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept={acceptTypes.join(',')}
            onChange={handleChange}
          />
          <div className="p-3 bg-primary-fixed/20 rounded-full text-primary mb-3">
            <Upload size={24} />
          </div>
          <h3 className="font-semibold text-charcoal mb-1">Drag and drop your CV</h3>
          <p className="text-xs text-secondary mb-4">
            Supports PDF, DOC, DOCX up to {maxSizeMB}MB
          </p>
          <button
            type="button"
            className="text-xs px-4 py-2 bg-primary text-primary-on font-semibold rounded-lg shadow-sm hover:bg-primary-container transition-colors"
            onClick={(e) => {
              e.stopPropagation();
              triggerFileInput();
            }}
          >
            Browse Files
          </button>
        </div>
      )}

      {(status === 'uploading' || status === 'processing') && (
        <div className="border border-outline-variant rounded-xl p-6 bg-surface">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-primary-fixed/20 rounded text-primary animate-pulse">
              <FileText size={20} />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-charcoal truncate">{fileDetails?.name}</p>
              <p className="text-xs text-secondary">
                {status === 'uploading' ? `Uploading... ${progress}%` : 'Parsing and analyzing CV...'}
              </p>
            </div>
            <RefreshCw size={16} className="text-primary animate-spin" />
          </div>
          <div className="w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary transition-all duration-300" 
              style={{ width: `${progress}%` }} 
            />
          </div>
        </div>
      )}

      {status === 'success' && fileDetails && (
        <div className="border border-tertiary/20 rounded-xl p-6 bg-tertiary/5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 bg-tertiary/10 rounded text-tertiary">
              <CheckCircle size={20} />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-charcoal truncate">{fileDetails.name}</p>
              <p className="text-xs text-secondary">{fileDetails.size} • Ready for analysis</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              className="p-1.5 text-secondary hover:text-primary hover:bg-surface-low rounded-lg transition-colors"
              onClick={triggerFileInput}
              title="Replace file"
            >
              <RefreshCw size={16} />
            </button>
            <button
              type="button"
              className="p-1.5 text-secondary hover:text-error hover:bg-error-container/20 rounded-lg transition-colors"
              onClick={clearFile}
              title="Delete file"
            >
              <Trash2 size={16} />
            </button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept={acceptTypes.join(',')}
            onChange={handleChange}
          />
        </div>
      )}

      {status === 'error' && (
        <div className="border border-error/20 rounded-xl p-6 bg-error/5">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-error/10 rounded text-error">
              <AlertTriangle size={20} />
            </div>
            <div className="flex-1">
              <p className="text-sm font-semibold text-charcoal">Upload Failed</p>
              <p className="text-xs text-error">{errorMsg}</p>
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="text-xs px-3 py-1.5 border border-outline hover:bg-surface-low rounded-lg font-semibold text-secondary transition-colors"
              onClick={clearFile}
            >
              Cancel
            </button>
            <button
              type="button"
              className="text-xs px-3 py-1.5 bg-primary text-primary-on hover:bg-primary-container rounded-lg font-semibold transition-colors"
              onClick={triggerFileInput}
            >
              Try Again
            </button>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            className="hidden"
            accept={acceptTypes.join(',')}
            onChange={handleChange}
          />
        </div>
      )}
    </div>
  );
};
