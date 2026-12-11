import { useMemo, useRef, useState } from 'react';

export function useSpeechRecognition(onText) {
  const recognitionRef = useRef(null);
  const [listening, setListening] = useState(false);
  const supported = 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;

  return useMemo(() => ({
    supported,
    listening,
    start() {
      if (!supported) return;
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.onresult = (event) => {
        const transcript = Array.from(event.results).map((result) => result[0].transcript).join(' ');
        onText(transcript);
      };
      recognition.onend = () => setListening(false);
      recognition.start();
      recognitionRef.current = recognition;
      setListening(true);
    },
    stop() {
      recognitionRef.current?.stop();
      setListening(false);
    }
  }), [supported, listening, onText]);
}
