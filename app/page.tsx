"use client";

import { useState } from "react";
import { Plus, Send, MessageSquare } from "lucide-react";

type Message = {
  role: "user" | "assistant";
  content: string;
};

type Chat = {
  title: string;
  messages: Message[];
};

export default function Home() {
  const [chats, setChats] = useState<Chat[]>([]);
  const [activeChat, setActiveChat] = useState<number | null>(null);
  const [userInput, setUserInput] = useState("");
  const [loading, setLoading] = useState(false);

  const createChat = () => {
    const newChat: Chat = {
      title: `Chat ${chats.length + 1}`,
      messages: [],
    };

    setChats([...chats, newChat]);
    setActiveChat(chats.length);
  };

const getAIResponse = async (prompt: string) => {
  try {
    setLoading(true);

    const GEMINI_API_URL =
      "https://generativelanguage.googleapis.com/v1beta/models";

    const MODEL_NAME = "gemini-2.5-flash";

    const API_KEY = "";

    const response = await fetch(
      `${GEMINI_API_URL}/${MODEL_NAME}:generateContent?key=${API_KEY}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `
You are NihongoTrainer, an expert Japanese language tutor.

For every user message:

1. Answer in Japanese.
2. Provide English translation.
3. Explain vocabulary.
4. Explain grammar if needed.

Format:

🇯🇵 Japanese
...

🇺🇸 English
...

Vocabulary
...

Grammar Notes
...

User Question:
${prompt}
                  `,
                },
              ],
            },
          ],
        }),
      }
    );

    const data = await response.json();

    console.log(data);

    const content =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "No response received.";

    return content;
  } catch (error) {
    console.error(error);
    return "Error communicating with Gemini.";
  } finally {
    setLoading(false);
  }
};



  const sendMessage = async () => {
  if (!userInput.trim() || activeChat === null) return;

  const prompt = userInput;

  const updatedChats = [...chats];

  updatedChats[activeChat].messages.push({
    role: "user",
    content: prompt,
  });

  setChats(updatedChats);
  setUserInput("");

  const aiResponse = await getAIResponse(prompt);

  updatedChats[activeChat].messages.push({
    role: "assistant",
    content: aiResponse,
  });

  setChats([...updatedChats]);

  
};

  return (
    <div className="flex h-screen">
      {/* Sidebar */}
      <div className="w-64 bg-slate-900 text-white p-4">
        <button
  disabled={loading}
          onClick={createChat}
          className="flex items-center gap-2 bg-blue-600 px-4 py-2 rounded w-full hover:bg-blue-500"
        >
          <Plus size={18} />
          New Chat
        </button>

        <div className="mt-4 space-y-2">
          {chats.map((chat, index) => (
            <button
  disabled={loading}
              key={index}
              onClick={() => setActiveChat(index)}
              className="flex items-center gap-2 w-full p-2 rounded hover:bg-slate-800"
            >
              <MessageSquare size={16} />
              {chat.title}
            </button>
          ))}
        </div>
      </div>

      {/* Main Area */}
      <div className="flex flex-col flex-1">
        {/* Header */}
        <div className="bg-blue-600 text-white p-6 text-center">
          <h1 className="text-3xl font-bold">NihongoTrainer</h1>
          <p>Learn Japanese with AI</p>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 bg-slate-100">
          {activeChat === null ? (
            <div className="text-center text-gray-500 mt-10">
              Create a new chat to begin learning Japanese.
            </div>
          ) : (
            chats[activeChat]?.messages.map((message, index) => (
              <div
                key={index}
                className={`mb-3 p-3 rounded-lg max-w-3xl ${
                  message.role === "user"
                    ? "bg-blue-600 text-white ml-auto"
                    : "bg-white border text-black"
                }`}
              >
                <div className="whitespace-pre-wrap">
                  {message.content}
                </div>
              </div>
            ))
          )}
        </div>

        {/* Input */}
        <div className="p-4 border-t bg-white flex gap-2">
          <input
            type="text"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder="Ask something in English or Japanese..."
            className="flex-1 border rounded-lg p-3 text-black bg-white outline-none focus:ring-2 focus:ring-blue-400"
          />

          <button
  disabled={loading}
            onClick={sendMessage}
            className="bg-blue-600 text-white px-4 rounded-lg hover:bg-blue-500"
          >
            <Send size={18} />
          </button>
        </div>
      </div>
    </div>
  );
}