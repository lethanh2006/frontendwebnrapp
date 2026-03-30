"use client";

import axios from "axios";
import { useRouter, useSearchParams } from "next/navigation";
import React, { useState, useRef, useEffect } from "react";
import Cookies from "js-cookie";
import VerifyOtp from "@/components/VerifyOtp";

const Loading = () => {
 
  return (
    <div className="fixex inset-0 flex items-center justify-center bg-white min-h-screen">
        <div className="h-12 w-12 border-4 border-gray-300 border-t-blue-600 rounded-full animate-spin" />
    
    </div>
  );
};

export default Loading;
