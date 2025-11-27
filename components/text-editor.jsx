'use client';

import { useState, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

export default function TextEditor({ text, setText }) {
  const textareaRef = useRef(null);
  const [selectedColor, setSelectedColor] = useState('#000000');

  const charCount = text.length;
  const lineCount = text.split('\n').length;
  const wordCount = text.trim().split(/\s+/).filter(Boolean).length;

  const applyColor = () => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;

    if (start === end) {
      alert('Please select some text first!');
      return;
    }

    const selectedText = text.substring(start, end);
    const coloredText = `[color:${selectedColor}]${selectedText}[/color]`;
    
    const newText = text.substring(0, start) + coloredText + text.substring(end);
    setText(newText);
  };

  const removeFormatting = () => {
    const cleanText = text.replace(/\[color:[^\]]+\]|\[\/color\]/g, '');
    setText(cleanText);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <span>📝</span> Text Input
        </CardTitle>
        <CardDescription>
          Type your text and apply colors to specific parts (like questions/answers)
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Color Formatting Tools */}
        <div className="flex gap-2 items-end p-3 bg-amber-50 border border-amber-200 rounded-lg flex-wrap">
          <div className="flex-1 space-y-1 min-w-[200px]">
            <Label className="text-xs">Select text color:</Label>
            <Select value={selectedColor} onValueChange={setSelectedColor}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="#000000">⚫ Black (Questions)</SelectItem>
                <SelectItem value="#0000FF">🔵 Blue (Answers)</SelectItem>
                <SelectItem value="#FF0000">🔴 Red</SelectItem>
                <SelectItem value="#008000">🟢 Green</SelectItem>
                <SelectItem value="#800080">🟣 Purple</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <Button onClick={applyColor} size="sm" className="bg-blue-500 hover:bg-blue-600">
            Apply Color
          </Button>
          <Button onClick={removeFormatting} size="sm" variant="outline">
            Clear All Colors
          </Button>
        </div>

        <div className="space-y-2">
          <Label htmlFor="text-input">Your Text</Label>
          <Textarea
            ref={textareaRef}
            id="text-input"
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Type your text here...&#10;&#10;1. Type your text&#10;2. Select text you want to color&#10;3. Choose a color and click 'Apply Color'"
            className="min-h-[350px] resize-none font-mono text-sm"
          />
        </div>
        
        <div className="flex gap-6 text-xs text-muted-foreground">
          <span className="flex items-center gap-1">
            <span className="font-semibold">{charCount}</span> characters
          </span>
          <span className="flex items-center gap-1">
            <span className="font-semibold">{wordCount}</span> words
          </span>
          <span className="flex items-center gap-1">
            <span className="font-semibold">{lineCount}</span> lines
          </span>
        </div>

        <div className="text-xs text-muted-foreground bg-blue-50 p-2 rounded border border-blue-200">
          💡 <strong>Tip:</strong> You'll see tags like [color:#000000] in the editor. Don't worry - they won't appear in the final output! Check the Preview below to see the actual colors.
        </div>
      </CardContent>
    </Card>
  );
}
