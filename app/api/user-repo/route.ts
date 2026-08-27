import { db } from "@/db";
import { repositories } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

// Fetch repositories for a specific user
export async function GET(req: NextRequest) {
    try {
        const searchParams = req.nextUrl.searchParams;
        const userId = searchParams.get('userId');

        if (!userId) {
            return NextResponse.json({ error: 'userId is required' }, { status: 400 });
        }

        const result = await db
            .select()
            .from(repositories)
            .where(eq(repositories.userId, Number(userId)));

        return NextResponse.json(result);
    } catch (error: any) {
        console.error('Fetch repositories error:', error);
        return NextResponse.json({ error: error.message || 'Failed to fetch repositories' }, { status: 500 });
    }
}

// Add a new repository to the database
export async function POST(req: NextRequest) {
    try {
        const body = await req.json();
        const {
            userId,
            repoId,
            name,
            fullName,
            private: isPrivate,
            htmlUrl,
            description,
            owner,
            language,
            defaultBranch,
            targetDomain = 'http://localhost:3000/',
            globalInstruction = ''
        } = body;

        if (!userId || !repoId || !name || !fullName || !owner || !defaultBranch) {
            return NextResponse.json({ error: 'Missing required repository fields' }, { status: 400 });
        }

        // Check if repo is already added for this user
        const existing = await db
            .select()
            .from(repositories)
            .where(
                and(
                    eq(repositories.userId, Number(userId)),
                    eq(repositories.repoId, Number(repoId))
                )
            );

        if (existing.length > 0) {
            return NextResponse.json({ error: 'Repository already added' }, { status: 400 });
        }

        const result = await db
            .insert(repositories)
            .values({
                userId: Number(userId),
                repoId: Number(repoId),
                name,
                fullName,
                private: isPrivate ? 1 : 0,
                htmlUrl,
                description,
                owner,
                language,
                defaultBranch,
                targetDomain,
                gloablInstruction: globalInstruction
            })
            .returning();

        return NextResponse.json(result[0], { status: 201 });
    } catch (error: any) {
        console.error('Add repository error:', error);
        return NextResponse.json({ error: error.message || 'Failed to add repository' }, { status: 500 });
    }
}

// Update repository settings (targetDomain, global instructions)
export async function PUT(req: NextRequest) {
    try {
        const body = await req.json();
        const { id, targetDomain, globalInstruction } = body;

        if (!id) {
            return NextResponse.json({ error: 'Repository DB id is required' }, { status: 400 });
        }

        const result = await db
            .update(repositories)
            .set({
                targetDomain,
                gloablInstruction: globalInstruction
            })
            .where(eq(repositories.id, Number(id)))
            .returning();

        if (result.length === 0) {
            return NextResponse.json({ error: 'Repository not found' }, { status: 404 });
        }

        return NextResponse.json(result[0]);
    } catch (error: any) {
        console.error('Update repository error:', error);
        return NextResponse.json({ error: error.message || 'Failed to update repository' }, { status: 500 });
    }
}
