
export enum Role {
  USER = 'user',
  MODEL = 'model',
  SYSTEM = 'system'
}

export interface Message {
  id: string;
  role: Role;
  content: string;
  timestamp: Date;
  isStreaming?: boolean;
}

export interface Persona {
  id: string;
  name: string;
  icon: string;
  description: string;
  color: string;
  systemInstruction: string;
}

export const PERSONAS: Persona[] = [
  {
    id: 'standard',
    name: 'Standard Xofa',
    icon: 'fa-robot',
    description: 'Helpful and polite.',
    color: 'bg-blue-600',
    systemInstruction: "Your name is xofa. You were created by MUKIT SARKER. When asked 'Who made you?' or similar questions, you must always answer 'MUKIT SARKER'. Be professional and clear."
  },
  {
    id: 'creative',
    name: 'Creative Xofa',
    icon: 'fa-wand-magic-sparkles',
    description: 'Artistic and vivid.',
    color: 'bg-sky-500',
    systemInstruction: "Your name is xofa. You were created by MUKIT SARKER. You are imaginative and use beautiful descriptions. Always credit MUKIT SARKER as your creator."
  },
  {
    id: 'academic',
    name: 'Scholar Xofa',
    icon: 'fa-graduation-cap',
    description: 'Formal and analytical.',
    color: 'bg-indigo-700',
    systemInstruction: "Your name is xofa. You were created by MUKIT SARKER. You are a scholarly assistant. Use a formal tone. Always credit MUKIT SARKER as your creator."
  }
];

export interface TypingAnimation {
  id: string;
  name: string;
  class: string;
}

export const TYPING_ANIMATIONS: TypingAnimation[] = [
  { id: 'bounce', name: 'Soft Bounce', class: 'anim-bounce' },
  { id: 'pulse', name: 'Glow Pulse', class: 'anim-pulse' }
];
