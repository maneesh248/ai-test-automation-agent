import React, { useEffect, useState, useContext } from 'react'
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
import { Search, Loader2, GitFork, Lock, Globe, Check } from 'lucide-react'
import axios from 'axios'
import { UserDetailsContext } from '@/context/userDetailContex'

type RepoDialogProps = {
    onRepoAdded?: () => void;
}

type GithubRepo = {
    id: number;
    name: string;
    full_name: string;
    private: boolean;
    html_url: string;
    description: string | null;
    language: string | null;
    default_branch: string;
    owner: string;
}

function RepoDialog({ onRepoAdded }: RepoDialogProps) {
    const { details: userDetail } = useContext(UserDetailsContext);
    const [open, setOpen] = useState(false);
    const [repos, setRepos] = useState<GithubRepo[]>([]);
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [selectedRepo, setSelectedRepo] = useState<GithubRepo | null>(null);
    const [adding, setAdding] = useState(false);

    useEffect(() => {
        if (open) {
            GetRepoList();
        }
    }, [open]);

    const GetRepoList = async () => {
        setLoading(true);
        try {
            const result = await axios.get('/api/github/repos', { withCredentials: true });
            setRepos(result.data || []);
        } catch (error) {
            console.error('Failed to fetch GitHub repositories:', error);
            if (axios.isAxiosError(error) && error.response?.status === 401) {
                window.location.href = '/api/github';
            }
        } finally {
            setLoading(false);
        }
    };

    const handleAddRepo = async () => {
        if (!selectedRepo || !userDetail) return;
        setAdding(true);
        try {
            await axios.post('/api/user-repo', {
                userId: userDetail.id,
                repoId: selectedRepo.id,
                name: selectedRepo.name,
                fullName: selectedRepo.full_name,
                private: selectedRepo.private ? 1 : 0,
                htmlUrl: selectedRepo.html_url,
                description: selectedRepo.description,
                owner: selectedRepo.owner,
                language: selectedRepo.language,
                defaultBranch: selectedRepo.default_branch,
            }, { withCredentials: true });
            setOpen(false);
            setSelectedRepo(null);
            if (onRepoAdded) {
                onRepoAdded();
            }
        } catch (error) {
            console.error('Failed to add repository:', error);
        } finally {
            setAdding(false);
        }
    };

    const filteredRepos = repos.filter(repo =>
        repo.full_name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button className="gap-2">
                    + Add Repo
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px] max-h-[85vh] flex flex-col">
                <DialogHeader>
                    <DialogTitle>Add Repository</DialogTitle>
                    <DialogDescription>
                        Search and select one of your GitHub repositories to connect.
                    </DialogDescription>
                </DialogHeader>

                <div className="relative my-2">
                    <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-zinc-500" />
                    <Input
                        placeholder="Search repositories..."
                        className="pl-9"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                    />
                </div>

                <div className="flex-1 overflow-y-auto min-h-[200px] max-h-[40vh] border rounded-lg border-zinc-200 dark:border-zinc-800 divide-y divide-zinc-200 dark:divide-zinc-800">
                    {loading ? (
                        <div className="h-full flex items-center justify-center p-8">
                            <Loader2 className="h-6 w-6 animate-spin text-zinc-500" />
                        </div>
                    ) : filteredRepos.length > 0 ? (
                        filteredRepos.map((repo) => (
                            <div
                                key={repo.id}
                                onClick={() => setSelectedRepo(repo)}
                                className={`p-3 flex items-center justify-between cursor-pointer transition ${selectedRepo?.id === repo.id
                                    ? 'bg-zinc-50 dark:bg-zinc-800'
                                    : 'hover:bg-zinc-50/50 dark:hover:bg-zinc-850'
                                    }`}
                            >
                                <div className="flex items-center gap-3">
                                    {repo.private ? (
                                        <Lock className="h-4 w-4 text-zinc-500" />
                                    ) : (
                                        <Globe className="h-4 w-4 text-zinc-500" />
                                    )}
                                    <div>
                                        <h4 className="font-medium text-sm text-zinc-900 dark:text-zinc-100">{repo.full_name}</h4>
                                        <p className="text-xs text-zinc-500">{repo.language || 'Unknown language'}</p>
                                    </div>
                                </div>
                                {selectedRepo?.id === repo.id && (
                                    <div className="bg-primary/10 p-1 rounded-full">
                                        <Check className="h-4 w-4 text-primary" />
                                    </div>
                                )}
                            </div>
                        ))
                    ) : (
                        <div className="h-full flex items-center justify-center p-8 text-zinc-500 text-sm">
                            No repositories found
                        </div>
                    )}
                </div>

                <DialogFooter className="gap-2 sm:gap-0 mt-4">
                    <DialogClose asChild>
                        <Button variant="ghost" disabled={adding}>Cancel</Button>
                    </DialogClose>
                    <Button
                        onClick={handleAddRepo}
                        disabled={!selectedRepo || adding}
                        className="gap-2"
                    >
                        {adding && <Loader2 className="h-4 w-4 animate-spin" />}
                        Add Repository
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

export default RepoDialog