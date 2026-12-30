import { X, User, Heart, Settings, LogOut, Info } from "lucide-react";
import { Button } from "./ui/button";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { ProfileAvatar } from "./ProfileAvatar";
import { useUnreadNotifications } from "@/hooks/use-notifications";
import { useProfile } from "@/hooks/use-profile";

interface ProfilePopupProps {
  isOpen: boolean;
  onClose: () => void;
}

const menuItems = [
  { icon: User, label: "Profile", path: "/profile" },
  { icon: Heart, label: "Notifications", path: "/notifications" },
  { icon: Info, label: "About", path: "/about" },
  { icon: Settings, label: "Settings", path: "/settings" },
];

export const ProfilePopup = ({ isOpen, onClose }: ProfilePopupProps) => {
  const navigate = useNavigate();
  const { profile, signOut } = useProfile();
  const unread = useUnreadNotifications();

  if (!isOpen) return null;

  const handleNavigation = (path: string) => {
    navigate(path);
    onClose();
  };

  return (
    <>
      <div 
        className="fixed inset-0 bg-black/50 z-[60] animate-in fade-in"
        onClick={onClose}
      />
      <div className="fixed right-0 top-0 bottom-0 w-full max-w-sm bg-card z-[70] shadow-2xl animate-in slide-in-from-right">
        <div className="flex flex-col h-full">
          <div className="p-6 border-b border-border">
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-4 top-4"
              onClick={onClose}
              aria-label="Close profile menu"
            >
              <X className="h-5 w-5" />
            </Button>
            
            <div className="flex flex-col items-center text-center mt-8">
              <ProfileAvatar className="h-24 w-24 mb-4 text-5xl" />
              <h2 className="text-xl font-bold">{profile.name}</h2>
              <p className="text-sm text-muted-foreground">@{profile.username}</p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4">
            <div className="space-y-1">
              {menuItems.map((item) => (
                <button
                  key={item.path}
                  onClick={() => handleNavigation(item.path)}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-lg hover:bg-secondary transition-colors text-left"
                >
                  <item.icon className="h-5 w-5" />
                  <span className="font-medium">{item.label}</span>
                  {item.path === "/notifications" && unread > 0 && <span className="ml-auto rounded-full bg-primary px-2 py-0.5 text-xs font-semibold text-primary-foreground">{unread > 99 ? "99+" : unread}</span>}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 border-t border-border">
            <Button
              variant="ghost"
              className="w-full justify-start gap-3 text-destructive hover:text-destructive"
              onClick={async () => { try { await signOut(); onClose(); navigate("/landing", { replace: true }); } catch (error) { toast.error(error instanceof Error ? error.message : "Couldn't sign out."); } }}
            >
              <LogOut className="h-5 w-5" />
              <span className="font-medium">Log Out</span>
            </Button>
          </div>
        </div>
      </div>
    </>
  );
};
