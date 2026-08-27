import { cookies } from "next/headers";
import { NextResponse } from "next/server";

export async function GET() {
    const cookiesStore = await cookies();
    const token = cookiesStore.get('gh_token')?.value;
    console.log('DEBUG: gh_token from cookie', token);

    if (!token) {
        return NextResponse.json({ error: 'Github token not found' }, { status: 401 });
    }

    const allRepos = [];
    let page = 1;

    while (true) {
        const res = await fetch(
            `https://api.github.com/user/repos?per_page=100&page=${page}&sort=updated`, {
            headers: {
                Authorization: `Bearer ${token}`,
                Accept: 'application/vnd.github+json'
            }
        });

        if (!res.ok) {
            return NextResponse.json(
                { error: 'Failed to fetch repositories' },
                { status: res.status }
            );
        }

        const repos = await res.json();

        if (repos.length === 0) {
            break;
        }

        allRepos.push(...repos);

        if (repos.length < 100) {
            break;
        }

        page++;
    }

    return NextResponse.json(allRepos.map(r => ({
        id: r.id,
        name: r.name,
        full_name: r.full_name,
        private: r.private,
        html_url: r.html_url,
        description: r.description,
        updated_at: r.updated_at,
        language: r.language,
        default_branch: r.default_branch,
        owner: r.owner.login
    }

    )));


}