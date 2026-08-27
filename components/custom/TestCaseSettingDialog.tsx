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
import { Settings, Loader2 } from 'lucide-react'
import axios from 'axios'
import { TestCase } from './UserRepoList'

type TestCaseSettingDialogProps = {
    testCase: TestCase;
    onReload: () => void;
}

function TestCaseSettingDialog({ testCase, onReload }: TestCaseSettingDialogProps) {
    const [open, setOpen] = useState(false);
    const [targetRoute, setTargetRoute] = useState(testCase.targetRoute || '');
    const [expectedResult, setExpectedResult] = useState(testCase.expectedResult || '');
    const [loading, setLoading] = useState(false);

    const handleSave = async () => {
        setLoading(true);
        try {
            await axios.put('/api/test-cases/settings', {
                id: testCase.id,
                targetRoute,
                expectedResult
            });
            setOpen(false);
            onReload();
        } catch (error) {
            console.error('Failed to update test case settings:', error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="ghost" size="icon">
                    <Settings className="h-4 w-4 text-zinc-500" />
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Test Case Settings</DialogTitle>
                    <DialogDescription>
                        Edit the routes and expectations for this test case.
                    </DialogDescription>
                </DialogHeader>
                <div className="grid gap-4 py-4">
                    <div className="grid gap-2">
                        <label htmlFor="targetRoute" className="text-sm font-medium">
                            Target Route
                        </label>
                        <Input
                            id="targetRoute"
                            value={targetRoute}
                            onChange={(e) => setTargetRoute(e.target.value)}
                            placeholder="/dashboard"
                        />
                    </div>
                    <div className="grid gap-2">
                        <label htmlFor="expectedResult" className="text-sm font-medium">
                            Expected Result
                        </label>
                        <Textarea
                            id="expectedResult"
                            value={expectedResult}
                            onChange={(e) => setExpectedResult(e.target.value)}
                            placeholder="User should see dashboard content."
                            rows={3}
                        />
                    </div>
                </div>
                <DialogFooter className="gap-2">
                    <DialogClose asChild>
                        <Button variant="ghost" disabled={loading}>Cancel</Button>
                    </DialogClose>
                    <Button onClick={handleSave} disabled={loading} className="gap-2">
                        {loading && <Loader2 className="h-4 w-4 animate-spin" />}
                        Save
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    )
}

export default TestCaseSettingDialog