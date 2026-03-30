"use client";
import ChatSideBar from "@/components/ChatSideBar";
import Loading from "@/components/Loading";
import { chat_service, useAppData, User } from "@/context/AppContext";
import { useRouter } from "next/navigation";
import React, { useEffect, useState, useRef } from "react";
import Cookies from "js-cookie";
import toast from "react-hot-toast";
import axios from "axios";
import ChatHeader from "@/components/ChatHeader";
import ChatMessages from "@/components/ChatMessages";
import MessageInput from "@/components/MessageInput";
import { SocketData } from "@/context/SocketContext";

export interface Message {
    _id: string;
    chatId: string;
    sender: string;
    text?: string;
    image?: {
        url: string;
        publicId: string;
    };
    messageType: "text" | "image";
    seen: boolean;
    seenAt: string;
    createdAt: string;
}

const ChatApp = () => {
    const {
        loading,
        isAuth,
        logoutUser,
        chats,
        user: loggedInUser,
        users,
        fetchChats,
        setChats,
    } = useAppData();

    const { socket, onlineUsers } = SocketData();
   
    const [selectedUser, setSelectedUser] = useState<string | null>(null);
    const [message, setMessage] = useState("");
    const [siderbarOpen, setSiderbarOpen] = useState(false);
    const [messages, setMessages] = useState<Message[] | null>(null);
    const [user, setUser] = useState<any>(null);
    const [showAllUser, setShowAllUser] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

    const router = useRouter();
    const otherUserId = user?.user?._id || user?._id;

    useEffect(() => {
        if (!isAuth && !loading) {
            router.push("/login");
        }
    }, [isAuth, router, loading]);

    const handleLogout = () => logoutUser();

    async function fetchChat() {
        const token = Cookies.get("token");
        try {
            const { data } = await axios.get(
                `${chat_service}/api/v1/message/${selectedUser}`,
                {
                    headers : {
                        Authorization : `Bearer ${token}`,
                    },
                }
            );
            setMessages(data.messages);
            setUser(data.user);
            await fetchChats();
        } catch (error) {
            console.error("❌ Error fetching chat:", error);
            toast.error("Failed to load messages");
        }
    }

    async function createChat(u: User) {
        try {
            const token = Cookies.get("token")
            const { data } = await axios.post(
                `${chat_service}/api/v1/chat/new`,
                {
                    userId: loggedInUser?._id,
                    otherUserId : u._id,
                },
                {
                    headers : {
                        Authorization : `Bearer ${token}`,
                    },
                }
            );
            setSelectedUser(data.chatId)
            setShowAllUser(false)
            await fetchChats();
        } catch (error){
            console.error("❌ Error creating chat:", error);
            toast.error("Failed to start chat");
        }
    }

    const handleMessageSend = async (e : any , imageFile? : File | null) => {
        e.preventDefault();
        if (!message.trim() && !imageFile) return;

        const token = Cookies.get("token");

        try {
            const formData = new FormData();
            formData.append("chatId", selectedUser!);
            if(message.trim()){
                formData.append("text", message.trim());
            }

            if(imageFile){
                formData.append("image", imageFile);
            }

            const { data } = await axios.post(
                `${chat_service}/api/v1/message`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            setMessages((prev) => {
                const currentMessages = prev ? [...prev] : [];
                const messageExists = currentMessages.some(
                    (msg) => msg._id === data.message._id
                );

                if (!messageExists) {
                    return [...currentMessages, data.message];
                }

                return currentMessages;
            });

            setMessage("");

        } catch (error: any) {
            console.error("❌ Error sending message:", error);
            toast.error(error.response?.data?.message || "Failed to send message");
        }
    };

    const handleTyping = (value: string) => {
        setMessage(value);
        if (!selectedUser || !socket || !otherUserId) return;

        socket.emit("typing", { chatId: selectedUser, targetUserId: otherUserId });

        if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        typingTimeoutRef.current = setTimeout(() => {
            socket.emit("typingStop", { chatId: selectedUser, targetUserId: otherUserId });
            typingTimeoutRef.current = null;
        }, 800);
    };

    useEffect(() => {
        if (!socket) return;

        const handleNewMessage = (data: { message: Message }) => {
            if (data.message?.chatId === selectedUser) {
                setMessages((prev) => {
                    const current = prev ? [...prev] : [];
                    if (current.some((m) => m._id === data.message._id)) return prev;
                    return [...current, data.message];
                });
            }
            fetchChats();
        };

        const handleUserTyping = (data: { chatId: string; userId: string }) => {
            if (data.chatId === selectedUser && data.userId === otherUserId) {
                setIsTyping(true);
            }
        };

        const handleUserTypingStop = (data: { chatId: string }) => {
            if (data.chatId === selectedUser) {
                setIsTyping(false);
            }
        };

        socket.on("newMessage", handleNewMessage);
        socket.on("userTyping", handleUserTyping);
        socket.on("userTypingStop", handleUserTypingStop);

        return () => {
            socket.off("newMessage", handleNewMessage);
            socket.off("userTyping", handleUserTyping);
            socket.off("userTypingStop", handleUserTypingStop);
        };
    }, [socket, selectedUser, otherUserId]);

    useEffect(() => {
        if (selectedUser) fetchChat();
    }, [selectedUser]);

    useEffect(() => {
        return () => {
            if (typingTimeoutRef.current) clearTimeout(typingTimeoutRef.current);
        };
    }, []);
    
    if (loading) return <Loading />;

    
    return (
        <div className="min-h-[calc(100vh-56px)] flex bg-white text-black relative overflow-hidden">
            <ChatSideBar
                sidebarOpen={siderbarOpen}
                setSidebarOpen={setSiderbarOpen}
                showAllUsers={showAllUser}
                setShowAllUsers={setShowAllUser}
                users={users}
                loggedInUser={loggedInUser}
                chats={chats}
                selectedUser={selectedUser}
                setSelectedUser={setSelectedUser}
                handleLogout={handleLogout}
                createChat={createChat}
                onlineUsers={onlineUsers}
            />
            <div className="flex-1 flex flex-col justify-between p-4 backdrop-blur-xl
            bg-white border-1 border-gray-200">
                <ChatHeader
                    user={user}
                    setSidebarOpen={setSiderbarOpen}
                    isTyping={isTyping}
                    otherUserId={otherUserId}
                    onlineUsers={onlineUsers}
                />
                <ChatMessages 
                    selectedUser={selectedUser}
                    messages={messages}
                    loggedInUser={loggedInUser}
                    />
                
                <MessageInput
                    selectedUser = {selectedUser}
                    message={message}
                    setMessage = {handleTyping}
                    handleMessageSend={handleMessageSend} 
                    />
            </div>
        </div>
    );
};

export default ChatApp;
