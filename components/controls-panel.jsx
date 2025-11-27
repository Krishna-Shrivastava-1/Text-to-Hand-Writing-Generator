'use client';

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Slider } from '@/components/ui/slider';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { useEffect, useState } from 'react';

export default function ControlsPanel({ config, setConfig }) {
  const [builtInFontsLoaded, setBuiltInFontsLoaded] = useState(false);

  // Built-in handwriting fonts you provide
  const builtInFonts = [
    { name: 'Handwriting 1', file: '/fonts/handwriting1.ttf', family: 'Handwriting1' },
    // { name: 'Handwriting 2', file: '/fonts/handwriting2.ttf', family: 'Handwriting2' },
    // { name: 'Handwriting 3', file: '/fonts/handwriting3.ttf', family: 'Handwriting3' },
  ];

  useEffect(() => {
    // Load all built-in fonts on component mount
    loadBuiltInFonts();
  }, []);

  const loadBuiltInFonts = async () => {
    try {
      for (const fontInfo of builtInFonts) {
        const font = new FontFace(fontInfo.family, `url(${fontInfo.file})`);
        const loadedFont = await font.load();
        document.fonts.add(loadedFont);
      }
      await document.fonts.ready;
      setBuiltInFontsLoaded(true);
      console.log('Built-in fonts loaded successfully');
    } catch (error) {
      console.error('Error loading built-in fonts:', error);
    }
  };

  const updateConfig = (key, value) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  const handleFontUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (event) => {
      const fontData = event.target.result;
      const fontName = file.name.replace(/\.[^/.]+$/, "").replace(/[^a-zA-Z0-9]/g, '');
      const fontFamilyName = `CustomFont${fontName}`;

      try {
        const font = new FontFace(fontFamilyName, `url(${fontData})`);
        const loadedFont = await font.load();
        document.fonts.add(loadedFont);
        await document.fonts.ready;
        
        updateConfig('fontFamily', fontFamilyName);
        updateConfig('customFontLoaded', true);
        
        console.log('Font loaded:', fontFamilyName);
        alert(`✅ Font "${file.name}" loaded successfully!`);
      } catch (error) {
        console.error('Error loading font:', error);
        alert('❌ Error loading font');
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <Card className="sticky top-24">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <span>⚙️</span> Customize
        </CardTitle>
        <CardDescription>
          Adjust settings to match your style
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <Tabs defaultValue="font" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="font">Font</TabsTrigger>
            <TabsTrigger value="paper">Paper</TabsTrigger>
          </TabsList>

          <TabsContent value="font" className="space-y-4 mt-4">
            {/* Custom Font Upload */}
            <div className="space-y-2 p-4 border-2 border-blue-200 rounded-lg bg-blue-50">
              <Label htmlFor="font-upload" className="text-base font-semibold">
                🖊️ Upload Your Own Handwriting Font
              </Label>
              <Input
                id="font-upload"
                type="file"
                accept=".ttf,.otf,.woff,.woff2"
                onChange={handleFontUpload}
                className="cursor-pointer bg-white"
              />
              <p className="text-xs text-muted-foreground">
                Upload your .ttf font file from Calligraphr
              </p>
              {config.customFontLoaded && (
                <p className="text-xs text-green-600 font-semibold">
                  ✅ Custom font is active!
                </p>
              )}
            </div>

            <Separator />

            {/* Built-in Handwriting Fonts */}
            {!config.customFontLoaded && (
              <div className="space-y-2">
                <Label htmlFor="font-select">Or Use Our Handwriting Fonts</Label>
                {!builtInFontsLoaded && (
                  <p className="text-xs text-amber-600">Loading fonts...</p>
                )}
                <Select
                  value={config.fontFamily}
                  onValueChange={(value) => updateConfig('fontFamily', value)}
                  disabled={!builtInFontsLoaded}
                >
                  <SelectTrigger id="font-select">
                    <SelectValue placeholder="Select a handwriting font" />
                  </SelectTrigger>
                  <SelectContent>
                    {builtInFonts.map((font) => (
                      <SelectItem key={font.family} value={font.family}>
                        {font.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-muted-foreground">
                  ✨ Try our handwriting fonts or upload your own!
                </p>

                {/* Font Preview */}
                {builtInFontsLoaded && (
                  <div className="p-3 bg-white border rounded-lg">
                    <p className="text-xs text-muted-foreground mb-2">Preview:</p>
                    <div 
                      style={{ 
                        fontFamily: config.fontFamily, 
                        fontSize: '20px',
                        color: config.inkColor
                      }}
                    >
                      The quick brown fox jumps over the lazy dog
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="space-y-2">
              <Label>Font Size: {config.fontSize}px</Label>
              <Slider
                value={[config.fontSize]}
                onValueChange={([value]) => updateConfig('fontSize', value)}
                min={18}
                max={42}
                step={2}
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <Label>Letter Spacing Fix: {config.letterSpacingFix || 0}px</Label>
              <Slider
                value={[config.letterSpacingFix || 0]}
                onValueChange={([value]) => updateConfig('letterSpacingFix', value)}
                min={0}
                max={5}
                step={0.5}
                className="w-full"
              />
              <p className="text-xs text-muted-foreground">
                Increase if letters overlap (like 't')
              </p>
            </div>

            <div className="space-y-2">
              <Label>Ink Color</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={config.inkColor}
                  onChange={(e) => updateConfig('inkColor', e.target.value)}
                  className="w-16 h-10 cursor-pointer"
                />
                <Input
                  type="text"
                  value={config.inkColor}
                  onChange={(e) => updateConfig('inkColor', e.target.value)}
                  className="flex-1"
                />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="paper" className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label>Line Spacing: {config.lineHeight}px</Label>
              <Slider
                value={[config.lineHeight]}
                onValueChange={([value]) => updateConfig('lineHeight', value)}
                min={40}
                max={90}
                step={5}
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <Label>Margin Width: {config.marginLeft}px</Label>
              <Slider
                value={[config.marginLeft]}
                onValueChange={([value]) => updateConfig('marginLeft', value)}
                min={0}
                max={150}
                step={10}
                className="w-full"
              />
            </div>

            <Separator />

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="show-lines" className="cursor-pointer">
                  Show Ruled Lines
                </Label>
                <Switch
                  id="show-lines"
                  checked={config.showLines}
                  onCheckedChange={(checked) => updateConfig('showLines', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="show-margin" className="cursor-pointer">
                  Show Margin Line
                </Label>
                <Switch
                  id="show-margin"
                  checked={config.showMargin}
                  onCheckedChange={(checked) => updateConfig('showMargin', checked)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label>Paper Color</Label>
              <div className="flex gap-2">
                <Input
                  type="color"
                  value={config.paperColor}
                  onChange={(e) => updateConfig('paperColor', e.target.value)}
                  className="w-16 h-10 cursor-pointer"
                />
                <Input
                  type="text"
                  value={config.paperColor}
                  onChange={(e) => updateConfig('paperColor', e.target.value)}
                  className="flex-1"
                />
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
