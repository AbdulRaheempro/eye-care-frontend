"use client";

import React, { useState, useEffect, useRef } from "react";
import { useTranslation } from "@/context/LanguageContext";
import { chatAPI } from "@/lib/api";
import { 
  MessageSquare, 
  Send, 
  Bot, 
  User, 
  RefreshCw, 
  AlertCircle, 
  Sparkles,
  ArrowDown
} from "lucide-react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

interface Message {
  id: string;
  sender: "user" | "bot";
  text: string;
  created_at: Date;
}

export default function ChatPage() {
  const { t, language } = useTranslation();
  const isRTL = language === "ur";

  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [typing, setTyping] = useState(false);
  
  const chatEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    // Initial greetings based on selected language
    const greetingText = language === "ur"
      ? "السلام علیکم! میں آنکھوں کی دیکھ بھال کا معاون ہوں۔ میں آپ کی آنکھوں کی بیماریوں، دیکھ بھال کے مشورے اور رپورٹوں کو سمجھنے میں مدد کر سکتا ہوں۔ میں خود بخود آپ کی زبان کا پتہ لگا سکتا ہوں۔ آپ مجھ سے کچھ بھی پوچھ سکتے ہیں!"
      : "Hello! I am your AI Eye Care Assistant. I can help answer questions about eye diseases, care tips, or explain your diagnostic reports. I auto-detect your language. How can I help you today?";
      
    setMessages([
      {
        id: "greet",
        sender: "bot",
        text: greetingText,
        created_at: new Date()
      }
    ]);
  }, [language]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, typing]);

  const handleSend = async (textToSend?: string) => {
    const messageText = textToSend || input;
    if (!messageText.trim()) return;

    if (!textToSend) setInput("");
    
    // Append user message
    const userMsg: Message = {
      id: Math.random().toString(),
      sender: "user",
      text: messageText,
      created_at: new Date()
    };
    
    setMessages(prev => [...prev, userMsg]);
    setTyping(true);

    try {
      const response = await chatAPI.sendMessage(messageText, language);
      const botResponse = response.data?.reply || response.data?.message || "Sorry, I am experiencing connection issues. Please try again.";
      
      const botMsg: Message = {
        id: Math.random().toString(),
        sender: "bot",
        text: botResponse,
        created_at: new Date()
      };
      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      console.error(err);
      const errMsg: Message = {
        id: Math.random().toString(),
        sender: "bot",
        text: "My apologies, I was unable to process your request. Please check your network and try again.",
        created_at: new Date()
      };
      setMessages(prev => [...prev, errMsg]);
    } finally {
      setTyping(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      handleSend();
    }
  };

  const suggestionChips = language === "ur" 
    ? [
        "گلوکوما کیا ہے؟",
        "آنکھوں کی دیکھ بھال کی عام تدابیر",
        "موتیا کے علاج کے بارے میں بتائیں",
        "ذیابیطس اور آنکھوں کی صحت"
      ]
    : [
        "What is Glaucoma?",
        "General eye care tips",
        "Explain Cataract treatments",
        "Diabetes and eye health"
      ];

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-10rem)] flex flex-col">
      <Card className="glass border-border/30 shadow-xl flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <CardHeader className={cn("border-b border-border/30 pb-3 flex flex-row items-center justify-between shrink-0", isRTL && "flex-row-reverse")}>
          <div className={cn(isRTL && "text-right")}>
            <CardTitle className="text-xl font-bold flex items-center gap-2">
              <Bot className="h-5 w-5 text-primary" />
              <span>AI Eye Care Assistant</span>
            </CardTitle>
            <CardDescription>
              Ask about eye conditions, symptoms, treatments, or report explanations.
            </CardDescription>
          </div>
          <Badge className="bg-primary/20 text-primary border-primary/30">Auto-Detect Lang</Badge>
        </CardHeader>

        {/* Message Panel Area */}
        <CardContent className="flex-1 overflow-y-auto p-4 md:p-6 space-y-4">
          <div className="flex flex-col gap-4">
            {messages.map((msg) => {
              const isBot = msg.sender === "bot";
              return (
                <div
                  key={msg.id}
                  className={cn(
                    "flex gap-3 max-w-[80%] items-start",
                    isBot ? (isRTL ? "ml-auto flex-row-reverse" : "mr-auto") : (isRTL ? "mr-auto" : "ml-auto flex-row-reverse")
                  )}
                >
                  <div className={cn(
                    "p-2 rounded-full shrink-0 shadow-sm",
                    isBot ? "bg-primary/10 text-primary" : "bg-secondary/15 text-secondary"
                  )}>
                    {isBot ? <Bot className="h-4 w-4" /> : <User className="h-4 w-4" />}
                  </div>

                  <div className="space-y-1">
                    <div
                      className={cn(
                        "p-3.5 rounded-2xl text-sm leading-relaxed shadow-sm",
                        isBot 
                          ? "bg-card border border-border/40 text-foreground rounded-tl-none" 
                          : "gradient-primary text-white rounded-tr-none",
                        isRTL && (isBot ? "rounded-tl-2xl rounded-tr-none text-right font-urdu" : "rounded-tr-2xl rounded-tl-none text-right font-urdu")
                      )}
                    >
                      <p className="whitespace-pre-line">{msg.text}</p>
                    </div>
                    <span className={cn("text-[9px] text-muted-foreground block px-1", isBot ? (isRTL ? "text-right" : "text-left") : (isRTL ? "text-left" : "text-right"))}>
                      {msg.created_at.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              );
            })}

            {/* Typing Indicator */}
            {typing && (
              <div className={cn("flex gap-3 items-center mr-auto", isRTL && "ml-auto flex-row-reverse")}>
                <div className="p-2 rounded-full bg-primary/10 text-primary shrink-0">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="p-3 bg-card border border-border/40 rounded-2xl rounded-tl-none flex gap-1 items-center justify-center h-10 w-16">
                  <span className="h-1.5 w-1.5 bg-primary/60 rounded-full typing-dot" />
                  <span className="h-1.5 w-1.5 bg-primary/60 rounded-full typing-dot" />
                  <span className="h-1.5 w-1.5 bg-primary/60 rounded-full typing-dot" />
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>
        </CardContent>

        {/* Input Footer */}
        <CardFooter className="border-t border-border/30 p-4 shrink-0 flex flex-col gap-3 bg-muted/5">
          {/* Suggestion Chips */}
          <div className={cn("flex flex-wrap gap-2 w-full", isRTL && "flex-row-reverse")}>
            {suggestionChips.map((chip, idx) => (
              <Button
                key={idx}
                variant="outline"
                size="sm"
                className="text-xs h-7 px-3 bg-background/50 hover:bg-primary/10 border-border/50 text-muted-foreground hover:text-primary rounded-full transition-colors"
                onClick={() => handleSend(chip)}
              >
                {chip}
              </Button>
            ))}
          </div>

          <div className={cn("flex gap-2 w-full", isRTL && "flex-row-reverse")}>
            <Input
              placeholder={isRTL ? "اپنا سوال یہاں لکھیں..." : "Ask your question here..."}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyPress}
              disabled={loading || typing}
              className={cn("flex-1 h-11 bg-background/50", isRTL && "text-right font-urdu")}
            />
            <Button
              onClick={() => handleSend()}
              disabled={!input.trim() || loading || typing}
              className="gradient-primary text-white font-semibold shadow-lg shadow-primary/20 h-11 px-5"
            >
              <Send className="h-4 w-4" />
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  );
}
