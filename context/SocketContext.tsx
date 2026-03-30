/**
 * ============================================
 * WEBSOCKET CONTEXT - FRONTEND
 * ============================================
 * 
 * Context này quản lý kết nối Socket.IO phía client.
 * - Kết nối tới backend khi user đã đăng nhập
 * - Nhận danh sách user online qua event "getOnlineUsers"
 * - Cung cấp socket và onlineUsers cho các component con
 */

"use client"

import { io, Socket } from "socket.io-client";
import { createContext , useContext, useEffect, useState } from "react";
import { chat_service, useAppData } from "./AppContext";

interface SocketContextType {
    socket : Socket | null;
    onlineUsers? : string[];
}

const SocketContext = createContext<SocketContextType | undefined>({
    socket : null,
    onlineUsers : []
});


interface ProviderProps {
    children : React.ReactNode;
}

export const SocketProvider = ({children} : ProviderProps) => {
    const [socket , setSocket] =  useState<Socket | null>(null);
    const {user} = useAppData();
    const [onlineUsers , setOnlineUsers] = useState<string[]>([]);

    // Kết nối Socket khi user đã đăng nhập (có user._id)
    useEffect(() => {
        if (!user?._id) return;

        // io() tạo kết nối tới server, query.userId gửi lên server để biết ai đang kết nối
        const newSocket = io(chat_service, {
            query: {
                userId: user._id  // Server dùng cái này để map userId -> socketId
            },
            transports: ["polling", "websocket"]  // Thử polling trước, rồi nâng cấp lên websocket
        });

        // Bắt lỗi kết nối
        newSocket.on("connect_error", (err) => {
            console.error("Socket connection error:", err.message);
        });

        // Lắng nghe event "getOnlineUsers" - server gửi danh sách userId đang online
        newSocket.on("getOnlineUsers", (users: string[]) => {
            setOnlineUsers(users);
        });

        setSocket(newSocket);

        // Cleanup: ngắt kết nối khi component unmount hoặc user đổi
        return () => {
            newSocket.disconnect();
        };
    }, [user?._id]);

    return (
        <SocketContext.Provider value={{socket , onlineUsers}}>
            {children}
        </SocketContext.Provider>
    )
}

// Hook để lấy socket và onlineUsers từ Context
export const SocketData = () => {
    const context = useContext(SocketContext);

    if (!context) {
        throw new Error("SocketData must be used within SocketProvider");
    }

    return context;
};
