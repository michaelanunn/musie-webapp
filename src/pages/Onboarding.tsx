import { useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useNavigate } from "react-router-dom";
import { useProfile } from "@/hooks/use-profile";
import { toast } from "sonner";
import { onboardingSchema } from "@/lib/profile-validation";
import { Drum, Guitar, Mic, Piano } from "lucide-react";
import { ZodError } from "zod";
import { PiecePicker } from "@/components/PiecePicker";
import { UsernameField } from "@/components/UsernameField";
import { ViolinIcon } from "@/components/icons/ViolinIcon";
import type { Piece } from "@/lib/pieces";
import { returnPath } from "@/lib/return-path";
import { usernameProblem } from "@/lib/username";

const instruments = [
  { id: "piano", name: "Piano", icon: Piano },
  { id: "guitar", name: "Guitar", icon: Guitar },
  { id: "violin", name: "Violin", icon: ViolinIcon },
  { id: "drums", name: "Drums", icon: Drum },
  { id: "bass", name: "Bass", icon: Guitar },
  { id: "vocals", name: "Singer", icon: Mic },
];

const Onboarding = () => {
  const navigate = useNavigate();
  const { profile, accountProfile, completeOnboarding, saving, signOut } = useProfile();
  const [step, setStep] = useState(1);
  const [name, setName] = useState(profile.name);
  const [username, setUsername] = useState(profile.username);
  const [selectedInstruments, setSelectedInstruments] = useState<string[]>(accountProfile?.instruments ?? []);
  const [selectedPieces, setSelectedPieces] = useState<Piece[]>([]);
  const [emoji, setEmoji] = useState(profile.emoji);
  const [message, setMessage] = useState("");

  const toggleInstrument = (id: string) => {
    if (selectedInstruments.includes(id)) {
      setSelectedInstruments(selectedInstruments.filter((i) => i !== id));
    } else if (selectedInstruments.length < 3) {
      setSelectedInstruments([...selectedInstruments, id]);
    }
  };

  const handleNext = async () => {
    setMessage("");
    if (step < 4) {
      setStep(step + 1);
    } else {
      try {
        const details = { name, username, bio: profile.bio, emoji, instruments: selectedInstruments, selected_pieces: selectedPieces.map((piece) => piece.id) };
        onboardingSchema.parse(details);
        await completeOnboarding(details);
        navigate(returnPath(), { replace: true });
      } catch (error) {
        const text = error instanceof ZodError ? error.issues[0].message : error instanceof Error ? error.message : "Couldn't save onboarding. Please try again.";
        setMessage(text);
        if (/username/i.test(text)) setStep(1);
      }
    }
  };

  const canProceed = () => {
    switch (step) {
      case 1:
        return name.trim().length > 0 && !usernameProblem(username);
      case 2:
        return selectedInstruments.length > 0;
      case 3:
        return selectedPieces.length === 3;
      case 4:
        return true;
      default:
        return false;
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <div className="max-w-md w-full">
        <h1 
          className="text-3xl font-bold text-center mb-8"
        >
          MUSIE
        </h1>

        <Card className="p-6">
          {step === 1 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-center mb-6">Welcome! Let's get started</h2>
              
              <div>
                <label htmlFor="onboarding-name" className="text-sm font-medium mb-2 block">Full Name</label>
                <Input
                  id="onboarding-name"
                  maxLength={50}
                  autoComplete="name"
                  placeholder="Your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>

              <div>
                <label htmlFor="onboarding-username" className="text-sm font-medium mb-2 block">Username</label>
                <UsernameField id="onboarding-username" value={username} onChange={setUsername} />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-center mb-2">Pick your instruments</h2>
              <p className="text-sm text-muted-foreground text-center mb-6">
                Select up to 3 instruments you play
              </p>
              
              <div className="grid grid-cols-3 gap-3">
                {instruments.map((instrument) => {
                  const Icon = instrument.icon;
                  const isSelected = selectedInstruments.includes(instrument.id);
                  return (
                    <button
                      key={instrument.id}
                      onClick={() => toggleInstrument(instrument.id)}
                      aria-pressed={isSelected}
                      className={`flex flex-col items-center gap-2 p-4 rounded-lg border-2 transition-colors ${
                        isSelected
                          ? "border-foreground bg-muted"
                          : "border-border hover:border-foreground/50"
                      }`}
                    >
                      <Icon className="h-8 w-8" />
                      <span className="text-xs font-medium">{instrument.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-center mb-2">Pick 3 pieces</h2>
              <p className="text-sm text-muted-foreground text-center mb-4">
                What pieces are you working on?
              </p>

              <PiecePicker selected={selectedPieces} onChange={setSelectedPieces} max={3} />
            </div>
          )}

          {step === 4 && (
            <div className="space-y-4">
              <h2 className="text-xl font-semibold text-center mb-2">Choose your profile emoji</h2>
              <p className="text-sm text-muted-foreground text-center mb-6">Pick an emoji for now. You can change it in your profile.</p>
              <div className="mx-auto mb-5 flex h-24 w-24 items-center justify-center rounded-full bg-muted text-5xl" role="img" aria-label="Selected profile emoji">{emoji}</div>
              <div className="grid grid-cols-4 gap-3" role="group" aria-label="Profile emoji choices">
                {["🎹", "🎸", "🎻", "🥁", "🎤", "🎺", "🎷", "🪕", "🎼", "🎧", "🎵", "🎶"].map((option) => <Button key={option} variant={emoji === option ? "default" : "outline"} className="h-12 text-2xl" onClick={() => setEmoji(option)} aria-label={`Choose ${option} emoji`} aria-pressed={emoji === option}>{option}</Button>)}
              </div>
            </div>
          )}

          {message && <p role="alert" className="mt-4 text-sm text-destructive">{message}</p>}
          <div className="mt-6 flex gap-3">
            {step > 1 && (
              <Button
                variant="outline"
                onClick={() => setStep(step - 1)}
                disabled={saving}
                className="flex-1"
              >
                Back
              </Button>
            )}
            <Button
              onClick={handleNext}
              disabled={saving || !canProceed()}
              className="flex-1"
            >
              {saving ? "Saving…" : step === 4 ? "All Set" : step === 3 && selectedPieces.length < 3 ? `Selected ${selectedPieces.length}/3` : "Next"}
            </Button>
            {step === 4 && (
              <Button
                variant="ghost"
                onClick={handleNext}
                disabled={saving}
              >
                Skip
              </Button>
            )}
          </div>

          <div className="flex justify-center gap-2 mt-6">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className={`h-1.5 w-8 rounded-full transition-colors ${
                  i === step ? "bg-foreground" : "bg-muted"
                }`}
              />
            ))}
          </div>
        </Card>
        <Button variant="ghost" className="mt-4 w-full" disabled={saving} onClick={async () => { try { await signOut(); navigate("/landing", { replace: true }); } catch { toast.error("Couldn't sign out. Please try again."); } }}>Sign out</Button>
      </div>
    </div>
  );
};

export default Onboarding;
