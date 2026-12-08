import { GoogleGenAI, Modality, LiveServerMessage } from '@google/genai';
import { CART_TOOL_DECLARATION, SUBMIT_ORDER_TOOL_DECLARATION } from '../constants';
import { createBlob, decode, decodeAudioData } from '../utils/audio-utils';

export class GeminiLiveService {
  private sessionPromise: Promise<any> | null = null;
  private inputAudioContext: AudioContext | null = null;
  private outputAudioContext: AudioContext | null = null;
  private nextStartTime = 0;
  private sources: Set<AudioBufferSourceNode> = new Set();
  private stream: MediaStream | null = null;
  private isMuted = false;

  async connect(callbacks: {
    onMessage?: (text: string) => void;
    onToolCall?: (name: string, args: any) => Promise<any>;
    systemInstruction: string;
  }) {
    if (this.sessionPromise) return this.sessionPromise;

    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    this.inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
    this.outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 24000 });
    
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch (err) {
      console.error("Failed to get user media", err);
      throw err;
    }

    this.sessionPromise = ai.live.connect({
      model: 'gemini-2.5-flash-native-audio-preview-12-2025',
      callbacks: {
        onopen: () => {
          this.startStreaming();
        },
        onmessage: async (message: LiveServerMessage) => {
          if (message.toolCall) {
            for (const fc of message.toolCall.functionCalls) {
              const result = await callbacks.onToolCall?.(fc.name, fc.args);
              this.sessionPromise?.then((session) => {
                session.sendToolResponse({
                  functionResponses: [{
                    id: fc.id,
                    name: fc.name,
                    response: { result: result || "ok" },
                  }]
                });
              });
            }
          }

          const base64Audio = message.serverContent?.modelTurn?.parts?.[0]?.inlineData?.data;
          if (base64Audio && this.outputAudioContext) {
            this.nextStartTime = Math.max(this.nextStartTime, this.outputAudioContext.currentTime);
            const buffer = await decodeAudioData(decode(base64Audio), this.outputAudioContext, 24000, 1);
            const source = this.outputAudioContext.createBufferSource();
            source.buffer = buffer;
            source.connect(this.outputAudioContext.destination);
            source.addEventListener('ended', () => this.sources.delete(source));
            source.start(this.nextStartTime);
            this.nextStartTime += buffer.duration;
            this.sources.add(source);
          }

          if (message.serverContent?.outputTranscription) {
            callbacks.onMessage?.(message.serverContent.outputTranscription.text);
          }

          if (message.serverContent?.interrupted) {
            this.stopAllAudio();
          }
        },
        onerror: (e: any) => {
          this.sessionPromise = null;
        },
        onclose: () => {
          this.sessionPromise = null;
        },
      },
      config: {
        responseModalities: [Modality.AUDIO],
        tools: [{ functionDeclarations: [CART_TOOL_DECLARATION, SUBMIT_ORDER_TOOL_DECLARATION] }],
        speechConfig: {
          voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } },
        },
        systemInstruction: callbacks.systemInstruction,
        outputAudioTranscription: {},
      },
    });

    return this.sessionPromise;
  }

  private startStreaming() {
    if (!this.inputAudioContext || !this.stream) return;
    const source = this.inputAudioContext.createMediaStreamSource(this.stream);
    const scriptProcessor = this.inputAudioContext.createScriptProcessor(4096, 1, 1);

    scriptProcessor.onaudioprocess = (e) => {
      this.sessionPromise?.then((session) => {
        if (!this.isMuted) {
          const inputData = e.inputBuffer.getChannelData(0);
          const pcmBlob = createBlob(inputData);
          try {
            session.sendRealtimeInput({ media: pcmBlob });
          } catch (err) {}
        }
      });
    };

    source.connect(scriptProcessor);
    scriptProcessor.connect(this.inputAudioContext.destination);
  }

  setMuted(muted: boolean) {
    this.isMuted = muted;
  }

  private stopAllAudio() {
    this.sources.forEach(s => { try { s.stop(); } catch (e) {} });
    this.sources.clear();
    this.nextStartTime = 0;
  }

  async disconnect() {
    if (this.sessionPromise) {
      try {
        const session = await this.sessionPromise;
        session.close();
      } catch (e) {}
      this.sessionPromise = null;
    }
    this.stream?.getTracks().forEach(t => t.stop());
    this.inputAudioContext?.close().catch(() => {});
    this.outputAudioContext?.close().catch(() => {});
    this.stopAllAudio();
  }
}

export const liveService = new GeminiLiveService();