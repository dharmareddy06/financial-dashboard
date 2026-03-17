"use client";

import { 
  User, UserCircle, Settings2, Fingerprint, Globe, Shield, Bell 
} from "lucide-react";

interface UserAvatarProps {
  avatarName?: string;
  size?: number;
  className?: string;
}

const iconMap: Record<string, any> = {
  UserCircle,
  Settings2,
  Fingerprint,
  Globe,
  Shield,
  Bell,
};

export default function UserAvatar({ avatarName, size = 20, className = "" }: UserAvatarProps) {
  // Check if avatarName is a base64 string or an image URL
  const isImage = avatarName?.startsWith('data:image/') || avatarName?.startsWith('http');

  if (isImage) {
    return (
      <img 
        src={avatarName} 
        alt="User Avatar" 
        className={`w-full h-full object-cover ${className}`}
      />
    );
  }

  const IconComponent = avatarName && iconMap[avatarName] ? iconMap[avatarName] : User;

  return <IconComponent size={size} className={className} />;
}
