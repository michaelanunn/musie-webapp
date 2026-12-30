import { Flame } from "lucide-react";
import { Button } from "./ui/button";
import { useState } from "react";
import { ProfilePopup } from "./ProfilePopup";
import { useStreak } from "@/hooks/use-activity";
import { useUnreadNotifications } from "@/hooks/use-notifications";
import { ProfileAvatar } from "./ProfileAvatar";
import musieLogo from "@/assets/musie-logo.jpeg.asset.json";

interface TopBarProps {
  showBranding?: boolean;
}

export const TopBar = ({ showBranding = true }: TopBarProps) => {
  const [showProfilePopup, setShowProfilePopup] = useState(false);
  const activity = useStreak();
  const unread = useUnreadNotifications();

  return (
    <>
      <header className="fixed top-0 left-0 right-0 bg-background border-b border-border z-40 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex-1" />
          
          {showBranding && (
            <div className="absolute left-1/2 -translate-x-1/2 flex items-center gap-2">
              <img src={musieLogo.url} alt="" aria-hidden="true" className="h-7 w-7 rounded-md object-cover" />
              <h1 className="text-xl font-bold tracking-tight">MUSIE</h1>
            </div>
          )}
          
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-secondary px-3 py-1.5 rounded-full">
              <span className="text-sm font-semibold" aria-label="Daily streak">{activity.isError ? "—" : activity.data ?? 0}</span>
              <Flame className="h-4 w-4 text-brass" />
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="relative rounded-full h-9 w-9"
              onClick={() => setShowProfilePopup(true)}
              aria-label={unread ? `Open profile menu, ${unread} new notifications` : "Open profile menu"}
            >
              <ProfileAvatar className="h-8 w-8 text-xl" />
              {unread > 0 && <span aria-hidden="true" className="absolute right-0 top-0 h-3 w-3 rounded-full border-2 border-background bg-primary" />}
            </Button>
          </div>
        </div>
      </header>

      <ProfilePopup 
        isOpen={showProfilePopup} 
        onClose={() => setShowProfilePopup(false)} 
      />
    </>
  );
};
