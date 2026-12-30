import { ProfileAvatar } from "@/components/ProfileAvatar";
import { ConnectionsDialog } from "@/components/ConnectionsDialog";
import { useConnectionCounts } from "@/hooks/use-connections";
import { useChangeAvatar } from "@/hooks/use-avatar";
import { PracticeLogList } from "@/components/PracticeLogList";
import { Layout } from "@/components/Layout";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { PostGrid } from "@/components/PostGrid";
import { UsernameField } from "@/components/UsernameField";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useProfile, type ProfileData } from "@/hooks/use-profile";
import { Check, Flame, Link2, Music, User } from "lucide-react";
import { useState, type FormEvent } from "react";
import { toast } from "sonner";
import { usernameProblem } from "@/lib/username";

const badges = [
  { icon: Music, color: "text-foreground", isComponent: false },
  { icon: User, color: "text-foreground", isComponent: false },
  { icon: Flame, color: "text-brass", isComponent: false },
];

const emojiOptions = [
  { emoji: "🎹", label: "piano" },
  { emoji: "🎸", label: "guitar" },
  { emoji: "🎻", label: "violin" },
  { emoji: "🥁", label: "drums" },
  { emoji: "🎤", label: "microphone" },
  { emoji: "🎺", label: "trumpet" },
  { emoji: "🎷", label: "saxophone" },
  { emoji: "🪕", label: "banjo" },
  { emoji: "🎼", label: "musical score" },
  { emoji: "🎧", label: "headphones" },
  { emoji: "🎵", label: "musical note" },
  { emoji: "🎶", label: "musical notes" },
];

const Profile = () => {
  const { profile, accountProfile, updateProfile, saving } = useProfile();
  const counts = useConnectionCounts();
  const avatar = useChangeAvatar();
  const [connections, setConnections] = useState<"followers"|"following"|null>(null);
  const [activeTab, setActiveTab] = useState("posts");
  const [isEditing, setIsEditing] = useState(false);
  const [draft, setDraft] = useState<ProfileData>(profile);
  const [copied, setCopied] = useState(false);

  const openEditor = () => {
    setDraft(profile);
    setIsEditing(true);
  };

  const saveProfile = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const name = draft.name.trim();
    const username = draft.username.trim().replace(/^@/, "");

    if (!name || !username) {
      toast.error("Add your name and username before saving.");
      return;
    }
    const problem = username !== profile.username && usernameProblem(username);
    if (problem) {
      toast.error(problem);
      return;
    }

    try {
      await updateProfile({ ...draft, name, username, bio: draft.bio.trim() });
      setIsEditing(false);
      toast.success("Profile updated");
    } catch (error) { toast.error(error instanceof Error ? error.message : "Couldn't save your profile."); }
  };

  const copyProfileLink = async () => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/profile`);
      setCopied(true);
      toast.success("Profile link copied");
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Couldn't copy the link. Please try again.");
    }
  };

  return (
    <Layout>
      <div className="max-w-2xl mx-auto px-4 py-6">
        <div className="mb-6">
          <div className="flex justify-center gap-3 mb-6">
            <div className="h-12 w-12 rounded-full border-2 border-border flex items-center justify-center" title="Order you joined Musie"><span className="text-xs font-bold">#{accountProfile?.member_number ?? "—"}</span></div>
            {badges.map((badge, i) => (
              <div
                key={i}
                className="h-12 w-12 rounded-full border-2 border-border bg-background flex items-center justify-center"
              >
                <badge.icon className={`h-5 w-5 ${badge.color}`} />
              </div>
            ))}
          </div>

          <div className="flex flex-col items-center text-center mb-4">
            <ProfileAvatar className="h-24 w-24 mb-3 text-5xl" />
            <h1 className="text-xl font-bold mb-1">{profile.name}</h1>
            <p className="text-sm text-muted-foreground mb-3">@{profile.username}</p>
            <p className="text-sm mb-4 px-4 whitespace-pre-wrap">{profile.bio}</p>
            <div className="w-full max-w-xs space-y-2">
              <Button variant="outline" className="w-full" onClick={openEditor}>
                Edit Profile
              </Button>
              <Button className="w-full h-12 text-base" onClick={copyProfileLink}>
                {copied ? <Check className="h-5 w-5" /> : <Link2 className="h-5 w-5" />}
                {copied ? "Profile link copied" : "Copy profile link"}
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 text-center py-6">
            <div>
              <p className="text-2xl font-bold">0</p>
              <p className="text-xs text-muted-foreground">Mastered</p>
            </div>
            <button type="button" onClick={() => setConnections("followers")} className="rounded-lg hover:bg-secondary" aria-label="View followers">
              <p className="text-2xl font-bold">{counts.isError ? "—" : counts.data?.followers ?? 0}</p>
              <p className="text-xs text-muted-foreground">Followers</p>
            </button>
            <button type="button" onClick={() => setConnections("following")} className="rounded-lg hover:bg-secondary" aria-label="View following">
              <p className="text-2xl font-bold">{counts.isError ? "—" : counts.data?.following ?? 0}</p>
              <p className="text-xs text-muted-foreground">Following</p>
            </button>
          </div>
        </div>

        <div className="flex gap-6 mb-6 border-b border-border justify-center">
          <button
            className={`pb-3 text-sm font-medium transition-colors ${
              activeTab === "posts"
                ? "text-foreground border-b-2 border-foreground"
                : "text-muted-foreground"
            }`}
            onClick={() => setActiveTab("posts")}
          >
            Posts
          </button>
          <button
            className={`pb-3 text-sm font-medium transition-colors ${
              activeTab === "logs"
                ? "text-foreground border-b-2 border-foreground"
                : "text-muted-foreground"
            }`}
            onClick={() => setActiveTab("logs")}
          >
            Logs
          </button>
          <button
            className={`pb-3 text-sm font-medium transition-colors ${
              activeTab === "liked"
                ? "text-foreground border-b-2 border-foreground"
                : "text-muted-foreground"
            }`}
            onClick={() => setActiveTab("liked")}
          >
            Liked
          </button>
        </div>

        {activeTab === "posts" && (
          <PostGrid scope={{ scope: "mine" }} empty={<p className="py-12 text-center text-sm text-muted-foreground">No posts yet</p>} />
        )}

        {activeTab === "logs" && <PracticeLogList empty="No practice logs yet" />}

        {activeTab === "liked" && (
          <PostGrid scope={{ scope: "liked" }} empty={<p className="py-12 text-center text-sm text-muted-foreground">No liked posts yet</p>} />
        )}
      </div>

      <ConnectionsDialog kind={connections} onClose={() => setConnections(null)} />
      <Dialog open={isEditing} onOpenChange={setIsEditing}>
        <DialogContent className="max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit profile</DialogTitle>
            <DialogDescription>
              Update your details, upload a photo or choose an emoji.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={saveProfile} className="space-y-5">
            <div>
              <Label htmlFor="profile-photo">Upload profile picture</Label>
              <Input id="profile-photo" type="file" accept="image/jpeg,image/png,image/webp" disabled={avatar.isPending} onChange={event => { const file=event.target.files?.[0]; if(file)void avatar.mutateAsync(file).then(() => toast.success("Profile picture saved")).catch(error => toast.error(error.message)); event.target.value=""; }} />
              <p className="mt-1 text-xs text-muted-foreground">JPG, PNG or WebP, up to 10 MB. Cropped square automatically.</p>
              {avatar.isPending && <p role="status">Saving picture…</p>}
              {accountProfile?.avatar_path && <Button type="button" variant="outline" className="mt-2" disabled={avatar.isPending} onClick={() => void avatar.mutateAsync(null).catch(error => toast.error(error.message))}>Use emoji instead</Button>}
              <Label className="block mt-4">Profile emoji</Label>
              <div className="mt-3 flex justify-center">
                <div className="h-20 w-20 rounded-full bg-muted flex items-center justify-center text-4xl">
                  <span role="img" aria-label="Selected profile emoji">{draft.emoji}</span>
                </div>
              </div>
              <div className="mt-3 grid grid-cols-6 gap-2" role="group" aria-label="Profile emoji choices">
                {emojiOptions.map((option) => (
                  <Button
                    key={option.label}
                    type="button"
                    variant={draft.emoji === option.emoji ? "default" : "outline"}
                    size="icon"
                    className="h-10 w-full text-xl"
                    aria-label={`Use ${option.label} emoji`}
                    aria-pressed={draft.emoji === option.emoji}
                    onClick={() => setDraft((current) => ({ ...current, emoji: option.emoji }))}
                  >
                    <span role="img" aria-hidden="true">{option.emoji}</span>
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-name">Name</Label>
              <Input
                id="profile-name"
                value={draft.name}
                maxLength={50}
                required
                onChange={(event) => setDraft((current) => ({ ...current, name: event.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="profile-username">Username</Label>
              <UsernameField id="profile-username" value={draft.username} onChange={(username) => setDraft((current) => ({ ...current, username }))} />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="profile-bio">Bio</Label>
                <span className="text-xs text-muted-foreground">{draft.bio.length}/160</span>
              </div>
              <Textarea
                id="profile-bio"
                value={draft.bio}
                maxLength={160}
                rows={3}
                onChange={(event) => setDraft((current) => ({ ...current, bio: event.target.value }))}
              />
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setIsEditing(false)}>
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save changes"}</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </Layout>
  );
};

export default Profile;
