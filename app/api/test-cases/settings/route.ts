import { db } from "@/db";
import { TestCasesTable } from "@/db/schema";
import { eq } from "drizzle-orm";
import { NextRequest, NextResponse } from "next/server";

// Update target route and expected result for an individual test case
export async function PUT(req: NextRequest) {
    try {
        const body = await req.json();
        const { id, targetRoute, expectedResult } = body;

        if (!id) {
            return NextResponse.json({ error: 'Test case id is required' }, { status: 400 });
        }

        const result = await db
            .update(TestCasesTable)
            .set({
                targetRoute,
                expectedResult
            })
            .where(eq(TestCasesTable.id, Number(id)))
            .returning();

        if (result.length === 0) {
            return NextResponse.json({ error: 'Test case not found' }, { status: 404 });
        }

        return NextResponse.json(result[0]);
    } catch (error: any) {
        console.error('Update test case settings error:', error);
        return NextResponse.json({ error: error.message || 'Failed to update test case' }, { status: 500 });
    }
}