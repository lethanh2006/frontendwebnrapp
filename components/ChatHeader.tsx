import { User } from "@/context/AppContext";
import { Menu, UserCircle } from "lucide-react";
import React from "react";


interface ChatHeaderProps {
    user: any;
    setSidebarOpen: (open: boolean) => void;
    isTyping: boolean;
    otherUserId?: string;
    onlineUsers?: string[];
}

const ChatHeader = ({ user, setSidebarOpen, isTyping, otherUserId, onlineUsers = [] }: ChatHeaderProps) => {
    return (
        <>
        {/* mobile */}
        <div className="sm:hidden fixed top-4 right-4 z-30">
            <button className="p-3 bg-gray-100 rounded-lg hover:bg-gray-200
            transition-colors"
            onClick={() => setSidebarOpen(true)}>
                <Menu className="w-5 h-5 text-gray-700" />
            </button>
        </div>

        <div className="mb-6 bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center gap-4">
                {
                    user ? (
                        <>
                            <div className="relative">
                                <div className="w-14 h-14 rounded-full bg-gray-100 flex items-center justify-center">
                                    <UserCircle className="w-8 h-8 text-gray-600" />
                                </div>
                                {otherUserId && onlineUsers.includes(otherUserId) && (
                                    <span className="absolute bottom-0 right-0 w-4 h-4 bg-green-500 rounded-full border-2 border-white" title="Online" />
                                )}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-3 mb-1">
                                    <h2 className="text-2xl font-bold text-black truncate">
                                        {user.user.name}
                                    </h2>
                                </div>
                                {isTyping && (
                                    <p className="text-sm text-blue-600 italic">typing...</p>
                                )}
                            </div>
                        </>  
                        ) : (
                        <div className="flex items-center gap-4">
                            <div className="w-14 h-14 rounded-full bg-gray-100 flex
                            items-center justify-center">
                                <UserCircle className="w-8 h-8 text-gray-600"/>
                            </div>
                            <div>
                                <h2 className="text-2xl font-bold text-gray-600">
                                    Chọn cuộc trò chuyện
                                </h2>
                                <p className="text-sm text-gray-500 mt-1">
                                    Chọn chat từ sidebar để bắt đầu
                                </p>
                            </div>
                        </div>
                    )
                }
            </div>
        </div>
        </>
    );
}

export default ChatHeader;