"use client";

import { useState, useRef, useEffect } from "react";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { createClient } from "@supabase/supabase-js";
import { useGetProfile, useUpdateProfile } from "@/hooks/use-profile";

// TODO: Move to env
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

export default function ProfilePage() {
    const { tokens } = useAuth();
    const { data: profile } = useGetProfile();
    const updateProfile = useUpdateProfile();

    const [uploading, setUploading] = useState(false);
    const [removing, setRemoving] = useState(false);
    const [avatarUrl, setAvatarUrl] = useState("");
    const [avatarError, setAvatarError] = useState<string | null>(null);
    const [firstName, setFirstName] = useState("");
    const [lastName, setLastName] = useState("");
    const [email, setEmail] = useState("");
    const [saving, setSaving] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // Keep avatarUrl in sync with vetProfile
    useEffect(() => {
        const url = profile?.profilePictureUrl || "";
        setAvatarError(null);
        setAvatarUrl(url);
        setFirstName(profile?.firstName || "");
        setLastName(profile?.lastName || "");
        setEmail(profile?.email || "");

        // Extract the path inside the bucket from the public URL
        const prefix = "/storage/v1/object/public/avatars/";
        const idx = url.indexOf(prefix);
        let path = "";
        if (idx !== -1) {
            path = url.substring(idx + prefix.length);
        }

        console.log('Current avatar path in bucket:', path);

        console.log('Profile picture URL:', profile?.profilePictureUrl);

    }, [profile?.profilePictureUrl]);

    // Diagnostic: try fetching the image to see browser response/status
    useEffect(() => {
        const url = avatarUrl || profile?.profilePictureUrl;
        if (!url) return;

        (async () => {
            try {
                const res = await fetch(url, { method: 'GET', mode: 'cors' });
                console.log('Image fetch status', res.status, res.statusText);
                if (!res.ok) {
                    setAvatarError(`Image fetch failed: ${res.status} ${res.statusText}`);
                } else {
                    setAvatarError(null);
                }
            } catch (err: any) {
                console.error('Image fetch error', err);
                setAvatarError(String(err?.message || err));
            }
        })();
    }, [avatarUrl, profile?.profilePictureUrl]);

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file || !tokens) return;
        setUploading(true);
        try {
            // Only use the path inside the bucket
            const filePath = `${profile?.id}/${file.name}`;
            const { error } = await supabase.storage.from("avatars").upload(filePath, file, { upsert: true });

            if (error) throw error;

            const { data } = supabase.storage.from("avatars").getPublicUrl(filePath);

            setAvatarUrl(data.publicUrl);
            updateProfile.mutate({ profilePictureUrl: data.publicUrl });
            toast.success("Profile picture updated");
        } catch (err: any) {
            toast.error(err.message || "Failed to upload");
        } finally {
            setUploading(false);
        }
    };

    const handleRemove = async () => {
        if (!avatarUrl || !tokens) return;
        setRemoving(true);
        try {
            // Extract the path inside the bucket from the public URL
            const prefix = "/storage/v1/object/public/avatars/";
            const idx = avatarUrl.indexOf(prefix);
            let path = "";
            if (idx !== -1) {
                path = avatarUrl.substring(idx + prefix.length);
            }
            if (path) {
                const { error } = await supabase.storage.from("avatars").remove([path]);
                if (error) throw error;
            }
            setAvatarUrl("");
            updateProfile.mutate({ profilePictureUrl: "" });
            toast.success("Profile picture removed");
        } catch (err: any) {
            toast.error(err.message || "Failed to remove");
        } finally {
            setRemoving(false);
        }
    };

    const handleSave = () => {
        if (!tokens) {
            toast.error("You must be logged in to update your profile");
            return;
        }

        setSaving(true);

        updateProfile.mutate(
            { firstName: firstName || "", lastName: lastName || "" },
            {
                onSuccess: () => {
                    setSaving(false);
                    toast.success("Profile updated");
                },
                onError: (err: any) => {
                    setSaving(false);
                    toast.error(err?.message || "Failed to update profile");
                },
            }
        );
    };

    return (
        <div className="max-w-xl mx-auto py-8 space-y-8">
            <h1 className="text-2xl font-bold mb-4">My Profile</h1>

            <div className="flex flex-col items-center gap-4">
                <Avatar className="h-32 w-32">
                    {(avatarUrl || profile?.profilePictureUrl) ? (
                        <AvatarImage
                            src={avatarUrl || profile?.profilePictureUrl}
                            alt="Profile"
                            crossOrigin="anonymous"
                            onError={() => {
                                setAvatarUrl("");
                                setAvatarError('Image failed to load');
                            }}
                        />
                    ) : (
                        <AvatarFallback>
                            {profile?.firstName?.[0]}
                            {profile?.lastName?.[0]}
                        </AvatarFallback>
                    )}
                </Avatar>

                <div className="flex gap-2">
                    <Button
                        variant="outline"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={uploading}
                    >
                        {avatarUrl ? "Change" : "Add"} Picture
                    </Button>
                    {avatarUrl && (
                        <Button variant="destructive" onClick={handleRemove} disabled={removing}>
                            Remove
                        </Button>
                    )}
                </div>

                {avatarError && (
                    <div className="text-sm text-destructive mt-2">{avatarError}</div>
                )}

                <Input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                />
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4">
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-sm font-medium text-muted-foreground">First name</label>
                        <Input value={firstName} onChange={(e) => setFirstName(e.target.value)} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium text-muted-foreground">Last name</label>
                        <Input value={lastName} onChange={(e) => setLastName(e.target.value)} />
                    </div>
                </div>

                <div>
                    <label className="block text-sm font-medium text-muted-foreground">Email</label>
                    <Input value={email} onChange={(e) => setEmail(e.target.value)} disabled />
                </div>

                <div className="flex justify-end">
                    <Button onClick={handleSave} disabled={saving}>
                        {saving ? "Saving..." : "Save Changes"}
                    </Button>
                </div>
            </div>
        </div>
    );
}