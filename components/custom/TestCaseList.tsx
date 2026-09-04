import React, { useState } from 'react'
import { Play, Eye, Terminal, ExternalLink, Loader2, CheckCircle2, XCircle } from 'lucide-react'
import { Button } from '../ui/button'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '@/components/ui/dialog'
import axios from 'axios'
import { TestCase, UserRepo } from './UserRepoList'

type TestCaseListProps = {
    testCases: TestCase[];
    onReload: (repoId: number) => void;
    repository: UserRepo;
}

function TestCaseList({ testCases, onReload, repository }: TestCaseListProps) {
    const [runningId, setRunningId] = useState<number | null>(null);
    const [logOpen, setLogOpen] = useState(false);
    const [selectedTestCase, setSelectedTestCase] = useState<TestCase | null>(null);

    const handleRunTest = async (testCase: TestCase | null) => {
        if (!testCase) return;
        setRunningId(testCase.id);
        try {
            const baseUrl = repository.targetDomain || 'http://localhost:3000/';
            const response = await axios.post('/api/test-cases/run', {
                testCaseId: testCase.id,
                baseUrl,
                mode: 'run'
            });
            console.log('Run response:', response.data);
            onReload(repository.repoId);
        } catch (error) {
            console.error('Failed to run test case:', error);
            // Axios error handling: show friendly message for 402 (payment required / insufficient credits)
            // and surface other errors generically.
            // Use optional chaining since error can be many shapes.
            const status = (error as any)?.response?.status;
            const message = (error as any)?.response?.data?.error || (error as any)?.message || 'Failed to run test case';
            if (status === 402) {
                alert('Unable to run test: insufficient credits or payment required. ' + message);
            } else {
                alert('Failed to run test case: ' + message);
            }
        } finally {
            setRunningId(null);
        }
    };

    const handleViewDetails = (testCase: TestCase) => {
        setSelectedTestCase(testCase);
        setLogOpen(true);
    };

    return (
        <div className="w-full space-y-4">
            <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Generated Test Cases</h3>
            </div>

            <div className="border rounded-lg overflow-hidden bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800">
                <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                    {testCases.map((tc) => (
                        <div key={tc.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition">
                            <div className="flex-1 space-y-1">
                                <div className="flex items-center gap-2 flex-wrap">
                                    <h4 className="font-semibold text-gray-900 dark:text-zinc-100">{tc.title}</h4>
                                    <span className="px-2 py-0.5 text-xs rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 capitalize">
                                        {tc.type}
                                    </span>
                                    {tc.status === 'passed' && (
                                        <span className="flex items-center gap-1 px-2 py-0.5 text-xs rounded-full bg-green-50 dark:bg-green-950/30 text-green-700 dark:text-green-400 border border-green-200 dark:border-green-800/30">
                                            <CheckCircle2 className="h-3 w-3" /> Passed
                                        </span>
                                    )}
                                    {tc.status === 'failed' && (
                                        <span className="flex items-center gap-1 px-2 py-0.5 text-xs rounded-full bg-red-50 dark:bg-red-950/30 text-red-700 dark:text-red-400 border border-red-200 dark:border-red-800/30">
                                            <XCircle className="h-3 w-3" /> Failed
                                        </span>
                                    )}
                                    {(tc.status === 'running' || runningId === tc.id) && (
                                        <span className="flex items-center gap-1 px-2 py-0.5 text-xs rounded-full bg-yellow-50 dark:bg-yellow-950/30 text-yellow-700 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-800/30 animate-pulse">
                                            <Loader2 className="h-3 w-3 animate-spin" /> Running
                                        </span>
                                    )}
                                    {tc.status === 'generated' && (
                                        <span className="px-2 py-0.5 text-xs rounded-full bg-blue-50 dark:bg-blue-950/30 text-blue-700 dark:text-blue-400 border border-blue-200 dark:border-blue-800/30">
                                            Generated
                                        </span>
                                    )}
                                </div>
                                <p className="text-sm text-zinc-500 dark:text-zinc-400 leading-relaxed">{tc.description}</p>
                                <div className="text-xs text-zinc-400 dark:text-zinc-500 mt-1 flex flex-wrap gap-x-4 gap-y-1">
                                    <span>Route: <code className="bg-zinc-50 dark:bg-zinc-800 px-1 py-0.5 rounded">{tc.targetRoute}</code></span>
                                    <span>Expected: <span className="italic">{tc.expectedResult}</span></span>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handleViewDetails(tc)}
                                    className="gap-1.5"
                                >
                                    <Eye className="h-4 w-4" />
                                    Details
                                </Button>
                                <Button
                                    size="sm"
                                    onClick={() => handleRunTest(tc)}
                                    disabled={runningId !== null || tc.status === 'running'}
                                    className="gap-1.5"
                                >
                                    {runningId === tc.id ? (
                                        <Loader2 className="h-4 w-4 animate-spin" />
                                    ) : (
                                        <Play className="h-4 w-4 fill-current" />
                                    )}
                                    Run
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* TestCase Details & Logs Dialog */}
            <Dialog open={logOpen} onOpenChange={setLogOpen}>
                {selectedTestCase && (
                    <DialogContent className="sm:max-w-[650px] max-h-[85vh] flex flex-col">
                        <DialogHeader>
                            <DialogTitle className="flex items-center gap-2">
                                <Terminal className="h-5 w-5 text-primary" />
                                Test Case: {selectedTestCase.title}
                            </DialogTitle>
                            <DialogDescription>
                                Detailed logs, code script and environment for the execution of this test.
                            </DialogDescription>
                        </DialogHeader>

                        <div className="flex-1 overflow-y-auto space-y-4 pr-1 my-2">
                            <div className="grid grid-cols-2 gap-2 text-sm bg-zinc-50 dark:bg-zinc-800/50 p-3 rounded-lg border border-zinc-100 dark:border-zinc-800">
                                <div>
                                    <span className="font-semibold text-zinc-500 block text-xs">Route</span>
                                    <code>{selectedTestCase.targetRoute || '/'}</code>
                                </div>
                                <div>
                                    <span className="font-semibold text-zinc-500 block text-xs">Type</span>
                                    <span className="capitalize">{selectedTestCase.type}</span>
                                </div>
                            </div>

                            {/* Browserbase Script */}
                            {selectedTestCase.browserbaseScript && (
                                <div className="space-y-1">
                                    <span className="font-semibold text-zinc-600 dark:text-zinc-400 text-sm">Playwright Automation Script</span>
                                    <pre className="bg-zinc-950 text-zinc-200 p-3 rounded-lg overflow-x-auto text-xs font-mono border border-zinc-800 max-h-48">
                                        <code>{selectedTestCase.browserbaseScript}</code>
                                    </pre>
                                </div>
                            )}

                            {/* Execution Logs */}
                            <div className="space-y-1 flex flex-col flex-1">
                                <span className="font-semibold text-zinc-600 dark:text-zinc-400 text-sm">Execution Logs</span>
                                <div className="bg-black text-green-400 p-3 rounded-lg overflow-y-auto text-xs font-mono h-48 border border-zinc-800 flex flex-col gap-1">
                                    {selectedTestCase.logs && selectedTestCase.logs.length > 0 ? (
                                        selectedTestCase.logs.map((log, i) => (
                                            <div key={i} className="whitespace-pre-wrap">{log}</div>
                                        ))
                                    ) : (
                                        <div className="text-zinc-500 italic">No execution logs available. Run the test first.</div>
                                    )}
                                </div>
                            </div>

                            {/* Session link */}
                            {selectedTestCase.sessionUrl && (
                                <div className="flex justify-between items-center p-3 bg-blue-50/50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-950 rounded-lg text-sm">
                                    <span className="text-blue-700 dark:text-blue-400 font-medium">Browserbase Live Session</span>
                                    <a
                                        href={selectedTestCase.sessionUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="text-blue-600 hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300 flex items-center gap-1 font-semibold"
                                    >
                                        View Recording <ExternalLink className="h-4 w-4" />
                                    </a>
                                </div>
                            )}
                        </div>

                        <DialogFooter>
                            <DialogClose asChild>
                                <Button variant="secondary">Close</Button>
                            </DialogClose>
                            <Button
                                onClick={() => {
                                    handleRunTest(selectedTestCase);
                                    setLogOpen(false);
                                }}
                                disabled={runningId !== null || selectedTestCase.status === 'running'}
                                className="gap-1.5"
                            >
                                {runningId === selectedTestCase.id ? (
                                    <Loader2 className="h-4 w-4 animate-spin" />
                                ) : (
                                    <Play className="h-4 w-4 fill-current" />
                                )}
                                Run Now
                            </Button>
                        </DialogFooter>
                    </DialogContent>
                )}
            </Dialog>
        </div>
    )
}

export default TestCaseList
