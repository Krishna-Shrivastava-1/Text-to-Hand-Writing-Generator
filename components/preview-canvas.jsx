'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';
import { FileImage, FileText, Loader2 } from 'lucide-react';

export default function PreviewCanvas({ text, config }) {
  const [pages, setPages] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [progress, setProgress] = useState('');

  useEffect(() => {
    generatePages();
  }, [text, config]);

  const parseColoredText = (text) => {
    const segments = [];
    let currentPos = 0;
    const colorRegex = /\[color:([^\]]+)\](.*?)\[\/color\]/g;
    let match;

    while ((match = colorRegex.exec(text)) !== null) {
      if (match.index > currentPos) {
        segments.push({
          text: text.substring(currentPos, match.index),
          color: config.inkColor
        });
      }
      
      segments.push({
        text: match[2],
        color: match[1]
      });
      
      currentPos = match.index + match[0].length;
    }
    
    if (currentPos < text.length) {
      segments.push({
        text: text.substring(currentPos),
        color: config.inkColor
      });
    }
    
    return segments.length > 0 ? segments : [{ text, color: config.inkColor }];
  };

  const generatePages = () => {
    if (!text.trim()) {
      setPages([]);
      return;
    }

    const lines = text.split('\n');
    
    // Calculate available space (A4 at 96 DPI)
    const pageHeight = 650; // Available height in pixels for text
    const maxLinesPerPage = Math.floor(pageHeight / config.lineHeight);
    
    const pageGroups = [];
    let currentPage = [];
    let currentLineCount = 0;
    
    lines.forEach((line) => {
      currentPage.push(line);
      currentLineCount++;
      
      // Check if we've filled a page
      if (currentLineCount >= maxLinesPerPage) {
        pageGroups.push([...currentPage]);
        currentPage = [];
        currentLineCount = 0;
      }
    });
    
    // Add remaining lines as last page
    if (currentPage.length > 0) {
      pageGroups.push(currentPage);
    }
    
    // Ensure we have at least one page
    setPages(pageGroups.length > 0 ? pageGroups : [lines]);
  };

  const renderColoredLine = (line) => {
    if (!line || line.trim() === '') {
      return '\u00A0';
    }
    
    const segments = parseColoredText(line);
    return segments.map((segment, idx) => (
      <span key={idx} style={{ color: segment.color }}>
        {segment.text}
      </span>
    ));
  };

  const overrideAllStyles = (doc) => {
    const sheets = doc.querySelectorAll('style, link[rel="stylesheet"]');
    sheets.forEach(sheet => sheet.remove());
    
    if (doc.body) {
      doc.body.style.backgroundColor = '#ffffff';
      doc.body.style.color = '#000000';
    }
    if (doc.documentElement) {
      doc.documentElement.style.backgroundColor = '#ffffff';
      doc.documentElement.style.color = '#000000';
    }
  };

  const downloadImage = async () => {
    if (pages.length === 0) return;

    setIsGenerating(true);
    setProgress('Preparing...');
    try {
      await document.fonts.ready;
      await new Promise(resolve => setTimeout(resolve, 2000));

      const element = document.getElementById('pure-page-0');
      if (!element) throw new Error('Page not found');

      setProgress('Capturing page...');
      const canvas = await html2canvas(element, {
        scale: 3,
        useCORS: true,
        allowTaint: true,
        backgroundColor: config.paperColor,
        logging: false,
        letterRendering: true,
        onclone: (clonedDoc) => {
          overrideAllStyles(clonedDoc);
        }
      });
      
      setProgress('Saving image...');
      canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = 'handwriting.png';
        link.href = url;
        link.click();
        URL.revokeObjectURL(url);
        setProgress('');
      }, 'image/png', 0.98);

    } catch (error) {
      console.error('Error:', error);
      alert('Error: ' + error.message);
      setProgress('');
    }
    setIsGenerating(false);
  };

  const downloadPDF = async () => {
    if (pages.length === 0) return;

    setIsGenerating(true);
    setProgress('Starting PDF generation...');
    
    try {
      await document.fonts.ready;
      await new Promise(resolve => setTimeout(resolve, 2000));

      const pdf = new jsPDF('p', 'mm', 'a4');

      for (let i = 0; i < pages.length; i++) {
        setProgress(`Processing page ${i + 1} of ${pages.length}...`);
        
        const element = document.getElementById(`pure-page-${i}`);
        if (!element) continue;

        await new Promise(resolve => setTimeout(resolve, 600));

        const canvas = await html2canvas(element, {
          scale: 2.5,
          useCORS: true,
          allowTaint: true,
          backgroundColor: config.paperColor,
          logging: false,
          letterRendering: true,
          onclone: (clonedDoc) => {
            overrideAllStyles(clonedDoc);
          }
        });

        const imgData = canvas.toDataURL('image/png', 0.92);

        if (i > 0) pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, 0, 210, 297, undefined, 'FAST');
        
        canvas.width = 0;
        canvas.height = 0;
      }

      setProgress('Saving PDF...');
      pdf.save('handwriting.pdf');
      setProgress('');
    } catch (error) {
      console.error('Error:', error);
      alert('Error: ' + error.message);
      setProgress('');
    }
    setIsGenerating(false);
  };

  if (!text.trim()) {
    return (
      <Card>
        <CardContent style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '64px 16px' }}>
          <div style={{ fontSize: '6rem', marginBottom: '1rem' }}>📄</div>
          <p style={{ color: '#71717a', textAlign: 'center' }}>
            Your handwritten pages will appear here...
            <br />
            <span style={{ fontSize: '0.875rem' }}>Start typing to see the preview</span>
          </p>
        </CardContent>
      </Card>
    );
  }

  const getTextStyle = (scale = 1) => ({
    fontFamily: config.fontFamily,
    fontSize: `${config.fontSize * scale}px`,
    lineHeight: `${config.lineHeight * scale}px`,
    wordWrap: 'break-word',
    overflowWrap: 'break-word',
    wordBreak: 'break-word',
    whiteSpace: 'pre-wrap',
    letterSpacing: `${(config.letterSpacingFix || 0) * scale}px`,
    wordSpacing: `${2 * scale}px`,
    textRendering: 'geometricPrecision',
    WebkitFontSmoothing: 'antialiased',
    MozOsxFontSmoothing: 'grayscale',
  });

  return (
    <>
      <Card>
        <CardHeader>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px' }}>
            <div>
              <CardTitle style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span>📄</span> Preview
              </CardTitle>
              <CardDescription>
                {pages.length} page{pages.length !== 1 ? 's' : ''} • A4 Size (210mm × 297mm)
              </CardDescription>
            </div>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
              {progress && (
                <span style={{ fontSize: '0.875rem', color: '#3b82f6', fontWeight: '500' }}>
                  {progress}
                </span>
              )}
              {/* <Button onClick={downloadImage} disabled={isGenerating} variant="outline" size="sm">
                {isGenerating ? (
                  <>
                    <Loader2 className='animate-spin' style={{ width: '16px', height: '16px' }} />
                    <span style={{ marginLeft: '8px' }}>Processing...</span>
                  </>
                ) : (
                  <>
                    <FileImage style={{ width: '16px', height: '16px' }} />
                    <span style={{ marginLeft: '8px' }}>Image</span>
                  </>
                )}
              </Button> */}
              <Button onClick={downloadPDF} disabled={isGenerating} size="sm">
                {isGenerating ? (
                  <>
                    <Loader2 className='animate-spin' style={{ width: '16px', height: '16px' }} />
                    <span style={{ marginLeft: '8px' }}>Processing...</span>
                  </>
                ) : (
                  <>
                    <FileText style={{ width: '16px', height: '16px' }} />
                    <span style={{ marginLeft: '8px' }}>PDF</span>
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div style={{ 
            display: 'flex', 
            flexDirection: 'column', 
            gap: '24px', 
            overflowY: 'auto', 
            maxHeight: '800px', 
            padding: '16px',
            backgroundColor: '#f8fafc',
            borderRadius: '8px'
          }}>
            {pages.map((pageLines, pageIdx) => (
              <div key={pageIdx} style={{ margin: '0 auto' }}>
                <div
                  style={{
                    width: '210mm',
                    height: '297mm',
                    backgroundColor: config.paperColor,
                    position: 'relative',
                    padding: '25mm 20mm',
                    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
                    borderRadius: '2px',
                    backgroundImage: config.showLines
                      ? `repeating-linear-gradient(transparent, transparent ${config.lineHeight - 1}px, #d5d5d5 ${config.lineHeight - 1}px, #d5d5d5 ${config.lineHeight}px)`
                      : 'none',
                    overflow: 'hidden', // Prevent overflow
                  }}
                >
                  {config.showMargin && (
                    <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${config.marginLeft}px`, borderLeft: '2px solid #ff9999' }} />
                  )}
                  <div style={{ 
                    marginLeft: config.showMargin ? `${config.marginLeft + 15}px` : '15px', 
                    paddingRight: '25px', 
                    maxWidth: 'calc(100% - 40px)',
                    height: '100%',
                    overflow: 'hidden'
                  }}>
                    {pageLines.map((line, lineIdx) => (
                      <div key={lineIdx} style={getTextStyle(1)}>
                        {renderColoredLine(line)}
                      </div>
                    ))}
                  </div>
                  <div style={{ position: 'absolute', bottom: '20px', left: '50%', transform: 'translateX(-50%)', fontFamily: config.fontFamily, color: '#999999', fontSize: '0.7rem' }}>
                    {pageIdx + 1}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Hidden download pages */}
      <div style={{ position: 'fixed', left: '-999999px', top: 0 }}>
        {pages.map((pageLines, pageIdx) => (
          <div
            key={`download-${pageIdx}`}
            id={`pure-page-${pageIdx}`}
            style={{
              width: 'calc(210mm * 3)',
              height: 'calc(297mm * 3)',
              backgroundColor: config.paperColor,
              padding: 'calc(25mm * 3) calc(20mm * 3)',
              position: 'relative',
              backgroundImage: config.showLines
                ? `repeating-linear-gradient(transparent, transparent ${(config.lineHeight * 3) - 3}px, #d5d5d5 ${(config.lineHeight * 3) - 3}px, #d5d5d5 ${config.lineHeight * 3}px)`
                : 'none',
              overflow: 'hidden',
            }}
          >
            {config.showMargin && (
              <div style={{ position: 'absolute', top: 0, bottom: 0, left: `${config.marginLeft * 3}px`, borderLeft: '6px solid #ff9999' }} />
            )}
            <div style={{ 
              marginLeft: config.showMargin ? `${(config.marginLeft + 15) * 3}px` : `${15 * 3}px`, 
              paddingRight: `${25 * 3}px`,
              maxWidth: `calc(100% - ${40 * 3}px)`,
            }}>
              {pageLines.map((line, lineIdx) => (
                <div key={lineIdx} style={getTextStyle(3)}>
                  {renderColoredLine(line)}
                </div>
              ))}
            </div>
            <div style={{ 
              position: 'absolute', 
              bottom: `${20 * 3}px`, 
              left: '50%', 
              transform: 'translateX(-50%)', 
              fontFamily: config.fontFamily, 
              color: '#999999', 
              fontSize: `${0.7 * 3}rem` 
            }}>
              {pageIdx + 1}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
