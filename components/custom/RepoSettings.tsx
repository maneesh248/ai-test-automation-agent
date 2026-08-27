import React, { useState } from 'react'
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
} from "@/components/ui/dialog"
import { Button } from '../ui/button'
import { Input } from '../ui/input'
import { Textarea } from '../ui/textarea'
import { Settings2, Loader2 } from 'lucide-react'
import axios from 'axios'
import { UserRepo } from './UserRepoList'

type RepoSettingsProps = {
    repo: UserRepo;
    setReload: () => void;
}

function RepoSettings({ repo, setReload }: RepoSettingsProps) {
    const [open, setOpen] = useState(false);
    const [targetDomain, setTargetDomain] = useState(repo.targetDomain || '');
    const [globalInstruction, setGlobalInstruction] = useState(repo.gloablInstruction || '');
    const [loading, setLoading] = useState(false);

    const handleSave = async () => {
        setLoading(true);
        try {
            await axios.put('/api/user-repo', {
                id: repo.id,
                targetDomain,
                globalInstruction
            });
            setOpen(false);
            setReload();
        } catch (error) {
            console.error('Failed to update repository settings:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="outline" size="sm" className="gap-2">
                    <Settings2 className="h-4 w-4" />
                    Settings
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Repository Settings</DialogTitle>
                    <DialogDescription>
                        Configure settings for {repo.name}.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                        <label htmlFor="targetDomain" className="text-sm font-medium">
                            Target Domain
                        </label>
                        <Input
                            id="targetDomain"
                            value={targetDomain}
                            onChange={(e) => setTargetDomain(e.target.value)}
                            placeholder="https://example.com"
                        />
                        <p className="text-xs text-gray-500">
                            The base URL where tests will run.
                        </p>
                    </div>
                    <div className="grid gap-2">
                        <label htmlFor="globalInstruction" className="text-sm font-medium">
                            Global AI Instructions
                        </label>
                        <Textarea
                            id="globalInstruction"
                            value={globalInstruction}
                            onChange={(e) => setGlobalInstruction(e.target.value)}
                            placeholder="e.g. Always login using test_user@example.com before executing workflows."
                            rows={4}
                        />
                        <p className="text-xs text-gray-500">
                            Custom instructions given to the AI for generating and running scripts.
                        </p>
                    </div>
                </div>
                <DialogFooter className="gap-2">
                    <DialogClose asChild>
                        <Button variant="ghost" disabled={loading}>Cancel</Button>
                    </DialogClose>
                    <Button onClick={handleSave} disabled={loading} className="gap-2">
                        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                        Save Changes
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

export default RepoSettings
