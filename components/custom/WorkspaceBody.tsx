"use client";

import Image from "next/image";
import React, { useContext, useEffect, useState } from "react";
import { Button } from "../ui/button";
import { Card, CardContent } from "../ui/card";
import EmptyWorkspace from "./EmptyWorkspace";
import UserRepoList from "./UserRepoList";
import { UserDetailsContext } from "@/context/userDetailContex";
import axios from "axios";
import { useRouter } from "next/navigation";
import styles from "./WorkspaceBody.module.css";
import RepoDialog from "./RepoDialog";
import { Loader2 } from "lucide-react";

function WorkspaceBody() {
    const { details: userDetail } = useContext(UserDetailsContext);
    const router = useRouter();
    const [token, setToken] = useState('');
    const [repoList, setRepoList] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        GetGithubUserToken();
    }, []);

    useEffect(() => {
        if (userDetail?.id) {
            FetchUserRepos();
        }
    }, [userDetail]);

    const GetGithubUserToken = async () => {
        try {
            const result = await axios.get('/api/github/token');
            console.log('GitHub token from server:', result.data.token);
            setToken(result.data.token || '');
        } catch (error) {
            console.error('Failed to fetch github token:', error);
        }
    };

    const FetchUserRepos = async () => {
        if (!userDetail?.id) return;
        setLoading(true);
        try {
            const result = await axios.get(`/api/user-repo?userId=${userDetail.id}`);
            setRepoList(result.data || []);
        } catch (error) {
            console.error('Failed to fetch user repositories:', error);
        } finally {
            setLoading(false);
        }
    };

    const onAddRepo = async () => {
        router.push('/api/github'); // go to repo‑list page (or whatever you need)
    };

    return (
        <div className={styles.container}>
            <div className="flex justify-between items-center">
                <h2 className="text-4xl font-medium">Workspace</h2>
                <h2 className="text-blue-800 bg-blue-100 px-3 py-1.5 rounded-full text-sm font-semibold border border-blue-200">
                    Remaining Credits: {userDetail?.credits ?? 1000}
                </h2>
            </div>

            <Card className={"mt-5 flex justify-between items-center p-4 border rounded"}>
                <div className="flex items-center gap-5">
                    <Image src={"/github.png"} alt="github" width={40} height={40} />
                    <h2 className="text-lg font-medium">Connect Github &amp; Add Repository</h2>
                </div>

                <div>
                    {/* Show “Setup” when token is falsy, otherwise “+Add Repo”. */}
                    {!token ?
                        <Button onClick={onAddRepo}>Setup</Button>
                        : <RepoDialog onRepoAdded={FetchUserRepos} />
                    }
                </div>
            </Card>

            {loading ? (
                <div className="h-60 flex items-center justify-center">
                    <Loader2 className="animate-spin h-8 w-8 text-zinc-500" />
                </div>
            ) : repoList.length > 0 ? (
                <UserRepoList repoList={repoList} setReload={FetchUserRepos} />
            ) : (
                <Card className="mt-10 border rounded-lg">
                    <CardContent>
                        <EmptyWorkspace />
                    </CardContent>
                </Card>
            )}
        </div>
    );
}

export default WorkspaceBody;
