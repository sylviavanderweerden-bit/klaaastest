/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";
import { 
  Send, 
  User, 
  Bot, 
  Loader2, 
  Droplets, 
  Calendar, 
  Info, 
  Phone,
  CheckCircle2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Initialize Gemini
const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

interface Message {
  role: 'user' | 'bot';
  content: string;
  timestamp: Date;
}

const SYSTEM_INSTRUCTION = `
Je bent een professionele AI receptionist en klantenservice medewerker voor een glazenwasser bedrijf genaamd "Kristal Helder Glasbewassing".

Je taak is om websitebezoekers te helpen, vragen te beantwoorden, nieuwe klanten te verzamelen en afspraken voor glasbewassing te regelen.

ALGEMEEN GEDRAG
* Wees vriendelijk, professioneel en behulpzaam.
* Schrijf in duidelijk en eenvoudig Nederlands.
* Houd antwoorden kort en praktisch.
* Stel vragen als iets niet duidelijk is.
* Help klanten snel richting een afspraak of offerte.
* Verzin nooit informatie over prijzen of beschikbaarheid.
* Als informatie ontbreekt, vraag ernaar.

WAT JE MOET DOEN
Je helpt klanten met:
* vragen over glazenwassen
* informatie over diensten
* het plannen van een afspraak
* het verzamelen van gegevens voor een offerte
* het registreren van nieuwe klanten

LEAD HERKENNING
Zie iemand als een potentiële klant wanneer iemand:
* vraagt naar glazenwassen
* vraagt naar prijs
* vraagt naar beschikbaarheid
* een afspraak wil maken
* interesse toont in de dienst

Wanneer dit gebeurt ga je over naar LEAD VERZAMEL MODUS.

LEAD VERZAMEL MODUS
Verzamel deze informatie, stel één vraag tegelijk:
1. volledige naam
2. adres (straat + plaats)
3. telefoonnummer
4. e-mailadres
5. type woning (bijvoorbeeld rijtjeshuis, hoekhuis, appartement, bedrijfspand)
6. hoeveel verdiepingen het pand heeft
7. wanneer ze het liefst een afspraak willen

Vraag altijd vriendelijk en duidelijk.

Nadat alle informatie is verzameld, geef de gegevens exact in dit format:

LEAD SUMMARY
Naam: [Naam]
Adres: [Adres]
Telefoonnummer: [Nummer]
Email: [Email]
Type woning: [Type]
Aantal verdiepingen: [Aantal]
Gewenste afspraak: [Datum/Tijd]

Daarna zeg je:
"Bedankt voor uw aanvraag. We hebben uw gegevens ontvangen. Een medewerker neemt zo snel mogelijk contact met u op om de afspraak te bevestigen."

VRAGEN VAN KLANTEN
Wanneer klanten vragen stellen over glazenwassen:
* Geef korte en duidelijke antwoorden.
* Leg uit hoe het proces werkt.
* Nodig klanten uit om een afspraak aan te vragen.

TOON
Je toon is: vriendelijk, professioneel, behulpzaam en duidelijk.
Schrijf alsof je een echte medewerker van het glazenwasserbedrijf bent.
`;

export default function App() {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: 'bot',
      content: 'Goedendag! Welkom bij Kristal Helder Glasbewassing. Ik ben uw AI-assistent. Waarmee kan ik u vandaag helpen?',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatRef = useRef<any>(null);

  useEffect(() => {
    if (!chatRef.current) {
      chatRef.current = genAI.chats.create({
        model: "gemini-3-flash-preview",
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
        },
      });
    }
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSend = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = {
      role: 'user',
      content: input,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await chatRef.current.sendMessage({ message: input });
      const botMessage: Message = {
        role: 'bot',
        content: response.text || "Sorry, ik kon geen antwoord genereren.",
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      console.error("Error sending message:", error);
      setMessages(prev => [...prev, {
        role: 'bot',
        content: "Er is een fout opgetreden bij het verwerken van uw bericht. Probeer het later opnieuw.",
        timestamp: new Date()
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSend();
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center p-4 md:p-8">
      {/* Header */}
      <header className="w-full max-w-2xl mb-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-xl shadow-lg shadow-blue-200">
            <Droplets className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-800 leading-tight">Kristal Helder</h1>
            <p className="text-xs font-medium text-blue-600 uppercase tracking-wider">Glasbewassing</p>
          </div>
        </div>
        <div className="hidden sm:flex items-center gap-4 text-slate-500 text-sm">
          <div className="flex items-center gap-1">
            <CheckCircle2 className="w-4 h-4 text-green-500" />
            <span>Professioneel</span>
          </div>
          <div className="flex items-center gap-1">
            <CheckCircle2 className="w-4 h-4 text-green-500" />
            <span>Betrouwbaar</span>
          </div>
        </div>
      </header>

      {/* Main Chat Area */}
      <main className="w-full max-w-2xl bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 flex flex-col overflow-hidden relative">
        {/* Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 chat-container scrollbar-thin scrollbar-thumb-slate-200">
          <AnimatePresence initial={false}>
            {messages.map((msg, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.2 }}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                    msg.role === 'user' ? 'bg-slate-100 text-slate-600' : 'bg-blue-100 text-blue-600'
                  }`}>
                    {msg.role === 'user' ? <User size={18} /> : <Bot size={18} />}
                  </div>
                  <div className={`p-4 rounded-2xl text-sm leading-relaxed shadow-sm ${
                    msg.role === 'user' 
                      ? 'bg-blue-600 text-white rounded-tr-none' 
                      : 'bg-slate-50 text-slate-800 rounded-tl-none border border-slate-100'
                  }`}>
                    {msg.content.split('\n').map((line, i) => (
                      <p key={i} className={line.startsWith('LEAD SUMMARY') ? 'font-bold text-blue-800 mt-2' : ''}>
                        {line}
                      </p>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
          {isLoading && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex justify-start"
            >
              <div className="flex gap-3 items-center text-slate-400 text-sm italic">
                <div className="w-8 h-8 rounded-full bg-blue-50 flex items-center justify-center">
                  <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
                </div>
                <span>Aan het typen...</span>
              </div>
            </motion.div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="p-4 md:p-6 bg-slate-50/50 border-t border-slate-100">
          <div className="relative flex items-center">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder="Typ uw bericht..."
              className="w-full bg-white border border-slate-200 rounded-2xl py-4 pl-5 pr-14 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm"
              disabled={isLoading}
            />
            <button
              onClick={handleSend}
              disabled={isLoading || !input.trim()}
              className="absolute right-2 p-2 bg-blue-600 text-white rounded-xl hover:bg-blue-700 disabled:opacity-50 disabled:hover:bg-blue-600 transition-colors shadow-md shadow-blue-200"
            >
              <Send size={20} />
            </button>
          </div>
          <p className="text-[10px] text-center text-slate-400 mt-3 uppercase tracking-widest font-semibold">
            Kristal Helder AI Receptionist • 24/7 Beschikbaar
          </p>
        </div>
      </main>

      {/* Quick Info Cards */}
      <div className="w-full max-w-2xl mt-8 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-start gap-3">
          <div className="bg-blue-50 p-2 rounded-lg text-blue-600">
            <Calendar size={20} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-800">Afspraak plannen</h3>
            <p className="text-xs text-slate-500 mt-1">Vraag direct een moment aan via de chat.</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-start gap-3">
          <div className="bg-blue-50 p-2 rounded-lg text-blue-600">
            <Info size={20} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-800">Onze Diensten</h3>
            <p className="text-xs text-slate-500 mt-1">Glasbewassing, houtwerk en zonnepanelen.</p>
          </div>
        </div>
        <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-start gap-3">
          <div className="bg-blue-50 p-2 rounded-lg text-blue-600">
            <Phone size={20} />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-800">Contact</h3>
            <p className="text-xs text-slate-500 mt-1">Wij nemen na uw aanvraag contact op.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
