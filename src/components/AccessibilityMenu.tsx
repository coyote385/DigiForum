import { useState, useEffect } from "react";
import { Settings, Plus, Minus, Eye, Volume2, Type, MousePointer } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "sonner";

interface AccessibilitySettings {
  fontSize: number;
  highContrast: boolean;
  readAloud: boolean;
  accessibleFont: boolean;
  largeCursor: boolean;
}

const DEFAULT_SETTINGS: AccessibilitySettings = {
  fontSize: 100,
  highContrast: false,
  readAloud: false,
  accessibleFont: false,
  largeCursor: false,
};

export const AccessibilityMenu = () => {
  const [settings, setSettings] = useState<AccessibilitySettings>(DEFAULT_SETTINGS);
  const [isReading, setIsReading] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("accessibility-settings");
    if (saved) {
      const parsed = JSON.parse(saved);
      setSettings(parsed);
      applySettings(parsed);
    }
  }, []);

  const applySettings = (newSettings: AccessibilitySettings) => {
    document.documentElement.style.fontSize = `${newSettings.fontSize}%`;
    
    if (newSettings.highContrast) {
      document.body.classList.add("high-contrast");
    } else {
      document.body.classList.remove("high-contrast");
    }

    if (newSettings.accessibleFont) {
      document.body.classList.add("accessible-font");
    } else {
      document.body.classList.remove("accessible-font");
    }

    if (newSettings.largeCursor) {
      document.body.classList.add("large-cursor");
    } else {
      document.body.classList.remove("large-cursor");
    }
  };

  const updateSettings = (updates: Partial<AccessibilitySettings>) => {
    const newSettings = { ...settings, ...updates };
    setSettings(newSettings);
    localStorage.setItem("accessibility-settings", JSON.stringify(newSettings));
    applySettings(newSettings);
  };

  const increaseFontSize = () => {
    const newSize = Math.min(settings.fontSize + 10, 150);
    updateSettings({ fontSize: newSize });
    toast.success(`Tamaño de texto: ${newSize}%`);
  };

  const decreaseFontSize = () => {
    const newSize = Math.max(settings.fontSize - 10, 80);
    updateSettings({ fontSize: newSize });
    toast.success(`Tamaño de texto: ${newSize}%`);
  };

  const toggleHighContrast = () => {
    updateSettings({ highContrast: !settings.highContrast });
    toast.success(settings.highContrast ? "Modo normal activado" : "Alto contraste activado");
  };

  const toggleReadAloud = () => {
    const newState = !settings.readAloud;
    updateSettings({ readAloud: newState });
    
    if (newState) {
      toast.success("Lectura en voz alta activada. Selecciona texto para escucharlo.");
    } else {
      toast.success("Lectura en voz alta desactivada");
      window.speechSynthesis.cancel();
      setIsReading(false);
    }
  };

  const speakText = (text: string) => {
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "es-ES";
    utterance.rate = 0.9;
    utterance.onstart = () => setIsReading(true);
    utterance.onend = () => setIsReading(false);
    window.speechSynthesis.speak(utterance);
  };

  const toggleAccessibleFont = () => {
    updateSettings({ accessibleFont: !settings.accessibleFont });
    toast.success(settings.accessibleFont ? "Fuente normal" : "Fuente accesible activada");
  };

  const toggleLargeCursor = () => {
    updateSettings({ largeCursor: !settings.largeCursor });
    toast.success(settings.largeCursor ? "Cursor normal" : "Cursor grande activado");
  };

  useEffect(() => {
    const handleTextSelection = () => {
      const selectedText = window.getSelection()?.toString().trim();
      if (selectedText && selectedText.length > 0) {
        speakText(selectedText);
      }
    };

    if (settings.readAloud) {
      document.addEventListener("mouseup", handleTextSelection);
    } else {
      document.removeEventListener("mouseup", handleTextSelection);
    }

    return () => {
      document.removeEventListener("mouseup", handleTextSelection);
      window.speechSynthesis.cancel();
    };
  }, [settings.readAloud]);

  return (
    <div className="fixed bottom-6 right-6 z-50">
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            size="icon"
            className="h-14 w-14 rounded-full shadow-elegant hover:shadow-glow transition-all"
            aria-label="Menú de accesibilidad"
          >
            <Settings className="h-6 w-6" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-64">
          <DropdownMenuLabel>Opciones de Accesibilidad</DropdownMenuLabel>
          <DropdownMenuSeparator />
          
          <DropdownMenuItem onClick={increaseFontSize} className="cursor-pointer">
            <Plus className="mr-2 h-4 w-4" />
            Aumentar texto ({settings.fontSize}%)
          </DropdownMenuItem>
          
          <DropdownMenuItem onClick={decreaseFontSize} className="cursor-pointer">
            <Minus className="mr-2 h-4 w-4" />
            Disminuir texto ({settings.fontSize}%)
          </DropdownMenuItem>
          
          <DropdownMenuSeparator />
          
          <DropdownMenuItem onClick={toggleHighContrast} className="cursor-pointer">
            <Eye className="mr-2 h-4 w-4" />
            {settings.highContrast ? "✓ " : ""}Alto contraste
          </DropdownMenuItem>
          
          <DropdownMenuItem 
            onClick={toggleReadAloud} 
            className="cursor-pointer"
          >
            <Volume2 className="mr-2 h-4 w-4" />
            {settings.readAloud ? "✓ " : ""}Lectura en voz alta
            {isReading && " (leyendo...)"}
          </DropdownMenuItem>
          
          <DropdownMenuItem onClick={toggleAccessibleFont} className="cursor-pointer">
            <Type className="mr-2 h-4 w-4" />
            {settings.accessibleFont ? "✓ " : ""}Fuente accesible
          </DropdownMenuItem>
          
          <DropdownMenuItem onClick={toggleLargeCursor} className="cursor-pointer">
            <MousePointer className="mr-2 h-4 w-4" />
            {settings.largeCursor ? "✓ " : ""}Cursor grande
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
};